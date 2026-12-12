import { useTranslation } from '@twig/i18n'
import { Toast, ToastProvider } from '@twig/ui'
import { useCallback, useState, type ReactNode } from 'react'

import { NotifyContext, type Notify, type Tone } from './notify-context'

/** Toasts for the whole app: one at a time, the newest replaces the last. */
export function NotifyProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation('shared')
  const [toast, setToast] = useState<{ id: number; message: string; tone: Tone } | null>(null)
  const notify = useCallback<Notify>(
    (message, tone = 'success') => setToast((last) => ({ id: (last?.id ?? 0) + 1, message, tone })),
    []
  )
  return (
    <ToastProvider>
      <NotifyContext value={notify}>{children}</NotifyContext>
      {toast && (
        <Toast
          key={toast.id}
          open
          onOpenChange={(open) => !open && setToast(null)}
          tone={toast.tone}
          closeLabel={t('close')}
        >
          {toast.message}
        </Toast>
      )}
    </ToastProvider>
  )
}
