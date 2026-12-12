import { useTranslation } from '@twig/i18n'
import type { ReactNode } from 'react'

import { useAuth } from '../hooks/use-auth'
import { LoginScreen } from './login-screen'

/** Shows its content only to a signed in person. */
export function AuthGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation('auth')
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <p role="status" className="p-4 text-sm text-muted-foreground">
        {t('loading')}
      </p>
    )
  }
  return status === 'signed-in' ? children : <LoginScreen />
}
