import { useTranslation } from '@twig/i18n'
import { Button, Dialog } from '@twig/ui'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { UnsavedContext, type Unsaved } from '../hooks/unsaved-context'

interface Asking {
  answer: Promise<boolean>
  decide: (leave: boolean) => void
}

/** One guard for every way of leaving: another page, signing out, closing. */
export function UnsavedProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation('editor')
  const check = useRef<() => boolean>(() => false)
  const asking = useRef<Asking | null>(null)
  const [open, setOpen] = useState(false)

  const unsaved = useMemo<Unsaved>(
    () => ({
      watch(next) {
        check.current = next
        return () => {
          if (check.current === next) check.current = () => false
        }
      },
      confirmLeave() {
        if (!check.current()) return Promise.resolve(true)
        if (!asking.current) {
          let decide: Asking['decide'] = () => undefined
          const answer = new Promise<boolean>((resolve) => (decide = resolve))
          asking.current = { answer, decide }
          setOpen(true)
        }
        return asking.current.answer
      }
    }),
    []
  )

  const decide = (leave: boolean) => {
    asking.current?.decide(leave)
    asking.current = null
    setOpen(false)
  }

  useEffect(() => {
    let leaving = false
    const hold = (event: BeforeUnloadEvent) => {
      if (leaving || !check.current()) return
      // The window stays; it is closed again if the person agrees.
      event.preventDefault()
      void unsaved.confirmLeave().then((leave) => {
        if (!leave) return
        leaving = true
        window.close()
      })
    }
    window.addEventListener('beforeunload', hold)
    return () => window.removeEventListener('beforeunload', hold)
  }, [unsaved])

  return (
    <UnsavedContext value={unsaved}>
      {children}
      <Dialog
        open={open}
        onOpenChange={(next) => !next && decide(false)}
        title={t('leave.title')}
        description={t('leave.description')}
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => decide(false)}>
            {t('leave.keep')}
          </Button>
          <Button variant="danger" onClick={() => decide(true)}>
            {t('leave.discard')}
          </Button>
        </div>
      </Dialog>
    </UnsavedContext>
  )
}
