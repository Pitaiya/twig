import { z } from 'zod'

import { AuthError, type AuthGateway } from '../model/gateway'
import { canUseOffline, sessionSchema, type Session } from '../model/session'

export interface DevGatewayOptions {
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  now?: () => number
  isOnline?: () => boolean
}

const storageKey = 'twig.dev-session'
const credentials = z.object({ email: z.email(), password: z.string().min(6) })

/**
 * A fake login for development, standing in until Firebase exists. It accepts
 * any well formed e-mail and password: it protects nothing.
 */
export function createDevGateway(options: DevGatewayOptions = {}): AuthGateway {
  const { storage = localStorage, now = Date.now, isOnline = () => navigator.onLine } = options

  const read = (): Session | null => {
    const raw = storage.getItem(storageKey)
    if (raw === null) return null
    try {
      return sessionSchema.parse(JSON.parse(raw))
    } catch {
      storage.removeItem(storageKey)
      return null
    }
  }

  const confirm = (email: string): Session => {
    const session = { user: { email }, verifiedAt: now() }
    storage.setItem(storageKey, JSON.stringify(session))
    return session
  }

  return {
    isDevelopment: true,

    async restore() {
      const session = read()
      if (!session) return null
      if (isOnline()) return confirm(session.user.email)
      return canUseOffline(session, now()) ? session : null
    },

    async signIn(email, password) {
      if (!isOnline()) throw new AuthError('offline')
      if (!credentials.safeParse({ email, password }).success) {
        throw new AuthError('invalid-credentials')
      }
      return confirm(email)
    },

    async idToken() {
      return null
    },

    async signOut() {
      storage.removeItem(storageKey)
    }
  }
}
