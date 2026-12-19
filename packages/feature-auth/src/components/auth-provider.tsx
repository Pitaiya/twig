import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { AuthContext, type Auth } from '../hooks/auth-context'
import type { AuthGateway } from '../model/gateway'
import type { Session } from '../model/session'

export function AuthProvider({ gateway, children }: { gateway: AuthGateway; children: ReactNode }) {
  // undefined while the remembered session is being read.
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    let active = true
    gateway
      .restore()
      .catch(() => null)
      .then((restored) => {
        if (active) setSession(restored)
      })
    return () => {
      active = false
    }
  }, [gateway])

  const auth = useMemo<Auth>(
    () => ({
      status: session === undefined ? 'loading' : session ? 'signed-in' : 'signed-out',
      session: session ?? null,
      isDevelopment: gateway.isDevelopment,
      signIn: async (email, password) => setSession(await gateway.signIn(email, password)),
      signInWithGoogle:
        gateway.signInWithGoogle && (async () => setSession(await gateway.signInWithGoogle?.())),
      signOut: async () => {
        await gateway.signOut()
        setSession(null)
      }
    }),
    [gateway, session]
  )

  return <AuthContext value={auth}>{children}</AuthContext>
}
