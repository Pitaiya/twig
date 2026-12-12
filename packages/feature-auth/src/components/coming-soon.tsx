import { useTranslation } from '@twig/i18n'
import { Toast, ToastProvider } from '@twig/ui'
import { useCallback, useContext, useState, type ReactNode } from 'react'

import { ComingSoonContext } from '../hooks/coming-soon-context'

/**
 * Fake doors of the sign in screen: paths that show but do not work yet tell
 * the person so in a toast. Shares one toast among every door inside it.
 */
export function ComingSoon({ children }: { children: ReactNode }) {
  const outer = useContext(ComingSoonContext)
  const { t } = useTranslation('auth')
  const [message, setMessage] = useState<string>()
  const announce = useCallback((text: string) => setMessage(text), [])

  if (outer) return children
  return (
    <ToastProvider>
      <ComingSoonContext value={announce}>{children}</ComingSoonContext>
      <Toast
        open={message !== undefined}
        onOpenChange={(open) => !open && setMessage(undefined)}
        closeLabel={t('close')}
      >
        {message}
      </Toast>
    </ToastProvider>
  )
}
