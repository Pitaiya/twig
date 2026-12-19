// A stand-in for the servers of Firebase Auth, so tests run the real SDK without
// reaching Google or creating accounts. It answers only what e-mail and password
// sign in needs.

export interface FakeAccount {
  email: string
  password: string
}

export interface FakeReply {
  status: number
  body: unknown
}

const signInPath = '/v1/accounts:signInWithPassword'
const lookupPath = '/v1/accounts:lookup'
const tokenPath = '/v1/token'
const idpPath = '/v1/accounts:signInWithIdp'

const encode = (value: object) =>
  btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

function token(uid: string): string {
  const now = Math.floor(Date.now() / 1000)
  const claims = {
    sub: uid,
    user_id: uid,
    iat: now,
    auth_time: now,
    exp: now + 3600,
    firebase: { sign_in_provider: 'password' }
  }
  return `${encode({ alg: 'none' })}.${encode(claims)}.signature`
}

const failure = (message: string): FakeReply => ({
  status: 400,
  body: { error: { code: 400, message } }
})

const ok = (body: unknown): FakeReply => ({ status: 200, body })

export function createFakeIdentity(accounts: FakeAccount[]) {
  const disabled = new Set<string>()
  let refusal: string | undefined

  const uidOf = (email: string) => `uid-${email}`
  const emailOf = (uid: string) => uid.slice('uid-'.length)
  const refreshToken = (uid: string) => `refresh:${uid}`

  const signIn = (body: string): FakeReply => {
    const { email, password } = JSON.parse(body) as FakeAccount
    if (refusal) return failure(refusal)
    if (!accounts.some((a) => a.email === email && a.password === password)) {
      return failure('INVALID_LOGIN_CREDENTIALS')
    }
    if (disabled.has(email)) return failure('USER_DISABLED')
    const uid = uidOf(email)
    return ok({
      localId: uid,
      email,
      registered: true,
      idToken: token(uid),
      refreshToken: refreshToken(uid),
      expiresIn: '3600'
    })
  }

  // The Google token of the fake is just the e-mail of the person.
  const signInWithGoogle = (body: string): FakeReply => {
    const { postBody } = JSON.parse(body) as { postBody: string }
    const email = new URLSearchParams(postBody).get('id_token') ?? ''
    if (disabled.has(email)) return failure('USER_DISABLED')
    const uid = uidOf(email)
    return ok({
      localId: uid,
      email,
      providerId: 'google.com',
      idToken: token(uid),
      refreshToken: refreshToken(uid),
      expiresIn: '3600'
    })
  }

  const lookup = (body: string): FakeReply => {
    const { idToken } = JSON.parse(body) as { idToken: string }
    const payload = idToken.split('.')[1] ?? ''
    const { sub } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as {
      sub: string
    }
    const email = emailOf(sub)
    if (disabled.has(email)) return failure('USER_DISABLED')
    return ok({
      users: [
        {
          localId: sub,
          email,
          emailVerified: false,
          providerUserInfo: [{ providerId: 'password', email, rawId: email, federatedId: email }],
          createdAt: '0',
          lastLoginAt: '0'
        }
      ]
    })
  }

  const refresh = (body: string): FakeReply => {
    const uid = (new URLSearchParams(body).get('refresh_token') ?? '').slice('refresh:'.length)
    if (disabled.has(emailOf(uid))) return failure('USER_DISABLED')
    const fresh = token(uid)
    return ok({
      access_token: fresh,
      id_token: fresh,
      refresh_token: refreshToken(uid),
      expires_in: '3600',
      token_type: 'Bearer',
      user_id: uid
    })
  }

  return {
    respond(url: string, body: string): FakeReply {
      const { pathname } = new URL(url)
      if (pathname === signInPath) return signIn(body)
      if (pathname === lookupPath) return lookup(body)
      if (pathname === tokenPath) return refresh(body)
      if (pathname === idpPath) return signInWithGoogle(body)
      return { status: 404, body: { error: { code: 404, message: `NOT_FAKED ${pathname}` } } }
    },
    /** As disabling the person in the console would. */
    disable: (email: string) => void disabled.add(email),
    /** Makes signing in fail with a code of the Firebase Auth API. */
    refuseSignIn: (message: string) => void (refusal = message)
  }
}

export type FakeIdentity = ReturnType<typeof createFakeIdentity>

/** The part of a Playwright page or context that serving the fake needs. */
interface Routable {
  route(
    url: RegExp,
    handler: (route: {
      request(): { url(): string; postData(): string | null }
      fulfill(reply: {
        status: number
        headers: Record<string, string>
        contentType: string
        body: string
      }): Promise<void>
    }) => Promise<void>
  ): Promise<unknown>
}

const identityUrls = /^https:\/\/(identitytoolkit|securetoken)\.googleapis\.com\//

/** Answers a browser in place of Google, so an end to end test never leaves the machine. */
export async function serveFakeIdentity(target: Routable, identity: FakeIdentity): Promise<void> {
  await target.route(identityUrls, async (route) => {
    const request = route.request()
    const reply = identity.respond(request.url(), request.postData() ?? '')
    await route.fulfill({
      status: reply.status,
      headers: { 'access-control-allow-origin': '*' },
      contentType: 'application/json',
      body: JSON.stringify(reply.body)
    })
  })
}
