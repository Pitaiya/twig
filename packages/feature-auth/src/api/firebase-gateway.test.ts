import { deleteApp, getApps } from 'firebase/app'
import { FirebaseError } from 'firebase/app'
import { browserLocalPersistence, GoogleAuthProvider, signInWithCredential } from 'firebase/auth'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { createFakeIdentity, type FakeIdentity } from '../../testing/identity'
import { AuthError } from '../model/gateway'
import { createFirebaseGateway, type GooglePopup } from './firebase-gateway'

const day = 24 * 60 * 60 * 1000
const config = {
  apiKey: 'test-api-key',
  authDomain: 'demo-twig.firebaseapp.com',
  projectId: 'demo-twig',
  appId: '1:1:web:1'
}
const email = 'ana@pitaiya.dev'
const password = 'segredo'

let now: number
let online: boolean
let reachable: boolean
let identity: FakeIdentity

/** Closes the app, as closing the window would, and opens it again. */
async function open(google?: GooglePopup) {
  await Promise.all(getApps().map(deleteApp))
  return createFirebaseGateway(config, { now: () => now, isOnline: () => online, google })
}

/** What the popup does once the person picks an account, without opening one. */
const picksAccount: GooglePopup = (auth) =>
  signInWithCredential(auth, GoogleAuthProvider.credential(email))

const popupFails =
  (code: string): GooglePopup =>
  () =>
    Promise.reject(new FirebaseError(code, code))

// Only the browser build asks the stubbed `fetch`: fail before anything leaves
// the machine if another one was loaded.
beforeAll(() => expect(browserLocalPersistence.type).toBe('LOCAL'))

beforeEach(() => {
  now = Date.parse('2026-12-03T12:00:00Z')
  online = true
  reachable = true
  identity = createFakeIdentity([{ email, password }])
  vi.stubGlobal('fetch', async (url: string, init?: { body?: unknown }) => {
    if (!online || !reachable) throw new TypeError('Failed to fetch')
    const reply = identity.respond(String(url), String(init?.body ?? ''))
    return new Response(JSON.stringify(reply.body), {
      status: reply.status,
      headers: { 'content-type': 'application/json' }
    })
  })
})

afterEach(async () => {
  await Promise.all(getApps().map(deleteApp))
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('createFirebaseGateway', () => {
  it('is a real login', async () => {
    expect((await open()).isDevelopment).toBe(false)
  })

  it('remembers a sign in until signing out', async () => {
    await expect((await open()).restore()).resolves.toBeNull()

    await expect((await open()).signIn(email, password)).resolves.toEqual({
      user: { email },
      verifiedAt: now
    })
    const reopened = await open()
    await expect(reopened.restore()).resolves.toMatchObject({ user: { email } })

    await reopened.signOut()
    await expect((await open()).restore()).resolves.toBeNull()
  })

  it('hands out the token of who is signed in, and of nobody else', async () => {
    const gateway = await open()
    await expect(gateway.idToken()).resolves.toBeNull()
    await gateway.signIn(email, password)
    await expect(gateway.idToken()).resolves.toEqual(expect.stringMatching(/^[^.]+\.[^.]+\./))
    await gateway.signOut()
    await expect(gateway.idToken()).resolves.toBeNull()
  })

  it('offers Google only where a popup can be opened', async () => {
    expect((await open()).signInWithGoogle).toBeUndefined()
    expect((await open(picksAccount)).signInWithGoogle).toBeDefined()
  })

  it('remembers a sign in with Google', async () => {
    await expect((await open(picksAccount)).signInWithGoogle?.()).resolves.toEqual({
      user: { email },
      verifiedAt: now
    })
    await expect((await open()).restore()).resolves.toMatchObject({ user: { email } })
  })

  it.each([
    ['auth/popup-closed-by-user', 'cancelled'],
    ['auth/cancelled-popup-request', 'cancelled'],
    ['auth/popup-blocked', 'popup-blocked'],
    ['auth/account-exists-with-different-credential', 'other-method'],
    ['auth/network-request-failed', 'offline']
  ])('explains the popup failure %s', async (firebase, code) => {
    const gateway = await open(popupFails(firebase))
    await expect(gateway.signInWithGoogle?.()).rejects.toMatchObject({ code })
  })

  it('does not open the popup without a connection', async () => {
    let opened = 0
    const gateway = await open((auth) => (opened++, picksAccount(auth)))
    online = false
    await expect(gateway.signInWithGoogle?.()).rejects.toMatchObject({ code: 'offline' })
    expect(opened).toBe(0)
  })

  it('never stores the password', async () => {
    await (await open()).signIn(email, password)
    const stored = Object.keys(localStorage).map((key) => localStorage.getItem(key))
    expect(stored.length).toBeGreaterThan(0)
    expect(stored.join()).not.toContain(password)
  })

  it('refuses a wrong password', async () => {
    await expect((await open()).signIn(email, 'errada')).rejects.toEqual(
      new AuthError('invalid-credentials')
    )
  })

  it.each([
    ['USER_DISABLED', 'invalid-credentials'],
    ['TOO_MANY_ATTEMPTS_TRY_LATER', 'too-many-attempts']
  ])('explains the refusal %s', async (message, code) => {
    identity.refuseSignIn(message)
    await expect((await open()).signIn(email, password)).rejects.toMatchObject({ code })
  })

  it('does not disguise a failure it does not know', async () => {
    identity.refuseSignIn('OPERATION_NOT_ALLOWED')
    const failure = await (await open()).signIn(email, password).catch((error: unknown) => error)
    expect(failure).toBeInstanceOf(Error)
    expect(failure).not.toBeInstanceOf(AuthError)
  })

  it.each([
    ['there is no connection', () => (online = false)],
    ['the server cannot be reached', () => (reachable = false)]
  ])('cannot sign in when %s', async (_name, cut) => {
    const gateway = await open()
    cut()
    await expect(gateway.signIn(email, password)).rejects.toMatchObject({ code: 'offline' })
  })

  it.each([
    ['without a connection', () => (online = false)],
    ['without reaching the server', () => (reachable = false)]
  ])('opens %s for seven days after the last check', async (_name, cut) => {
    await (await open()).signIn(email, password)

    now += 6 * day
    await (await open()).restore() // online: checked again

    cut()
    now += 7 * day
    await expect((await open()).restore()).resolves.toMatchObject({ user: { email } })
    now += 1
    await expect((await open()).restore()).resolves.toBeNull()

    online = true
    reachable = true
    await expect((await open()).restore()).resolves.toMatchObject({ verifiedAt: now })
  })

  it('closes the session of a person who was disabled', async () => {
    await (await open()).signIn(email, password)
    identity.disable(email)

    await expect((await open()).restore()).resolves.toBeNull()
    online = false
    await expect((await open()).restore()).resolves.toBeNull()
  })

  it('does not open offline on a check it cannot read', async () => {
    await (await open()).signIn(email, password)
    localStorage.setItem('twig.session-check', 'not json')
    online = false
    await expect((await open()).restore()).resolves.toBeNull()
  })
})
