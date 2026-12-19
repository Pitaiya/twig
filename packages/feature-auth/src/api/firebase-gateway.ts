import { FirebaseError, initializeApp } from 'firebase/app'
import {
  browserLocalPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
  type UserCredential
} from 'firebase/auth'
import { z } from 'zod'

import type { FirebaseConfig } from '../model/firebase-config'
import { AuthError, type AuthFailure, type AuthGateway } from '../model/gateway'
import { canUseOffline, type Session } from '../model/session'

/** Asks the person for a Google account and signs them in with it. */
export type GooglePopup = (auth: Auth) => Promise<UserCredential>

export interface FirebaseGatewayOptions {
  /** Given where a popup can be opened. */
  google?: GooglePopup
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  now?: () => number
  isOnline?: () => boolean
}

const storageKey = 'twig.session-check'
const checkSchema = z.object({ uid: z.string(), verifiedAt: z.number() })

const failures: Record<string, AuthFailure> = {
  'auth/invalid-credential': 'invalid-credentials',
  'auth/invalid-email': 'invalid-credentials',
  'auth/user-disabled': 'invalid-credentials',
  'auth/user-not-found': 'invalid-credentials',
  'auth/wrong-password': 'invalid-credentials',
  'auth/network-request-failed': 'offline',
  'auth/account-exists-with-different-credential': 'other-method',
  'auth/cancelled-popup-request': 'cancelled',
  'auth/popup-blocked': 'popup-blocked',
  'auth/popup-closed-by-user': 'cancelled',
  'auth/too-many-requests': 'too-many-attempts'
}

/** What says for certain that a remembered session is no longer good. */
const revoked = new Set([
  'auth/invalid-user-token',
  'auth/user-disabled',
  'auth/user-not-found',
  'auth/user-token-expired'
])

/**
 * Login by e-mail and password, or with Google, with Firebase Auth. A remembered session is
 * checked on every opening with a connection, and opens the app without one for
 * a limited time after the last check.
 */
export function createFirebaseGateway(
  config: FirebaseConfig,
  options: FirebaseGatewayOptions = {}
): AuthGateway {
  const {
    google,
    storage = localStorage,
    now = Date.now,
    isOnline = () => navigator.onLine
  } = options
  // No popup resolver here: nothing of Google is loaded before the person asks.
  const auth = initializeAuth(initializeApp(config), {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence]
  })

  const lastCheck = (uid: string): number | null => {
    try {
      const check = checkSchema.parse(JSON.parse(storage.getItem(storageKey) ?? 'null'))
      return check.uid === uid ? check.verifiedAt : null
    } catch {
      return null
    }
  }

  const confirm = (user: User, email: string): Session => {
    const verifiedAt = now()
    storage.setItem(storageKey, JSON.stringify({ uid: user.uid, verifiedAt }))
    return { user: { email }, verifiedAt }
  }

  const forget = async () => {
    await signOut(auth)
    storage.removeItem(storageKey)
  }

  const attempt = async (
    enter: () => Promise<UserCredential>,
    typedEmail = ''
  ): Promise<Session> => {
    if (!isOnline()) throw new AuthError('offline')
    try {
      const { user } = await enter()
      return confirm(user, user.email ?? typedEmail)
    } catch (error) {
      const failure = error instanceof FirebaseError ? failures[error.code] : undefined
      throw failure ? new AuthError(failure) : error
    }
  }

  return {
    isDevelopment: false,

    async restore() {
      await auth.authStateReady()
      const user = auth.currentUser
      if (!user?.email) return null
      if (isOnline()) {
        try {
          await user.getIdToken(true)
          return confirm(user, user.email)
        } catch (error) {
          if (error instanceof FirebaseError && revoked.has(error.code)) {
            await forget()
            return null
          }
          // The server did not answer: the offline rule decides.
        }
      }
      const verifiedAt = lastCheck(user.uid)
      if (verifiedAt === null) return null
      const session = { user: { email: user.email }, verifiedAt }
      return canUseOffline(session, now()) ? session : null
    },

    signIn: (email, password) =>
      attempt(() => signInWithEmailAndPassword(auth, email, password), email),

    ...(google && { signInWithGoogle: () => attempt(() => google(auth)) }),

    async idToken() {
      await auth.authStateReady()
      return (await auth.currentUser?.getIdToken()) ?? null
    },

    signOut: forget
  }
}
