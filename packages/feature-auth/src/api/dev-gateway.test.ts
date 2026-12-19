import { beforeEach, describe, expect, it } from 'vitest'

import { AuthError } from '../model/gateway'
import { createDevGateway } from './dev-gateway'

const day = 24 * 60 * 60 * 1000

let now: number
let online: boolean
let stored: Map<string, string>

const storage = {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => void stored.set(key, value),
  removeItem: (key: string) => void stored.delete(key)
}
const gateway = () => createDevGateway({ storage, now: () => now, isOnline: () => online })

beforeEach(() => {
  now = Date.parse('2026-12-02T12:00:00Z')
  online = true
  stored = new Map()
})

describe('createDevGateway', () => {
  it('declares itself a development login', () => {
    expect(gateway().isDevelopment).toBe(true)
  })

  it('has no token, as no server would accept it', async () => {
    await gateway().signIn('ana@pitaiya.dev', 'segredo')
    await expect(gateway().idToken()).resolves.toBeNull()
  })

  it('remembers a sign in until signing out', async () => {
    await expect(gateway().restore()).resolves.toBeNull()

    await gateway().signIn('ana@pitaiya.dev', 'segredo')
    await expect(gateway().restore()).resolves.toMatchObject({
      user: { email: 'ana@pitaiya.dev' }
    })

    await gateway().signOut()
    await expect(gateway().restore()).resolves.toBeNull()
  })

  it('never stores the password', async () => {
    await gateway().signIn('ana@pitaiya.dev', 'segredo')
    expect([...stored.values()].join()).not.toContain('segredo')
  })

  it.each([
    ['ana', 'segredo'],
    ['ana@pitaiya.dev', '12345']
  ])('refuses %s with password %s', async (email, password) => {
    await expect(gateway().signIn(email, password)).rejects.toEqual(
      new AuthError('invalid-credentials')
    )
  })

  it('cannot sign in without a connection', async () => {
    online = false
    await expect(gateway().signIn('ana@pitaiya.dev', 'segredo')).rejects.toMatchObject({
      code: 'offline'
    })
  })

  it('opens offline for seven days after the last online opening', async () => {
    await gateway().signIn('ana@pitaiya.dev', 'segredo')

    now += 6 * day
    await gateway().restore() // online: checked again

    online = false
    now += 7 * day
    await expect(gateway().restore()).resolves.not.toBeNull()
    now += 1
    await expect(gateway().restore()).resolves.toBeNull()

    online = true
    await expect(gateway().restore()).resolves.not.toBeNull()
  })

  it.each(['not json', '{"user":{"email":1}}'])(
    'discards a stored session like %s',
    async (raw) => {
      await gateway().signIn('ana@pitaiya.dev', 'segredo')
      const [key] = [...stored.keys()]
      stored.set(key as string, raw)

      await expect(gateway().restore()).resolves.toBeNull()
      expect(stored.size).toBe(0)
    }
  )
})
