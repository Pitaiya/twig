import { createContext } from 'react'

import type { Session } from '../model/session'

export type AuthStatus = 'loading' | 'signed-out' | 'signed-in'

export interface Auth {
  status: AuthStatus
  session: Session | null
  isDevelopment: boolean
  signIn(email: string, password: string): Promise<void>
  signInWithGoogle?(): Promise<void>
  signOut(): Promise<void>
}

export const AuthContext = createContext<Auth | null>(null)
