import type { Session } from './session'

/** What the apps need from a login provider. */
export interface AuthGateway {
  /** True for the fake login, which the screens must announce. */
  readonly isDevelopment: boolean
  /** The session that may open the app now, if any. */
  restore(): Promise<Session | null>
  signIn(email: string, password: string): Promise<Session>
  /** Absent where Google cannot be offered. */
  signInWithGoogle?(): Promise<Session>
  /** The token that proves to a server who is signed in. Null when nobody can be proven. */
  idToken(): Promise<string | null>
  signOut(): Promise<void>
}

export type AuthFailure =
  | 'cancelled'
  | 'invalid-credentials'
  | 'offline'
  | 'other-method'
  | 'popup-blocked'
  | 'too-many-attempts'

export class AuthError extends Error {
  constructor(readonly code: AuthFailure) {
    super(code)
    this.name = 'AuthError'
  }
}
