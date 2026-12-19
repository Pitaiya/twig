import { useTranslation } from '@twig/i18n'
import { Button } from '@twig/ui'
import type { ReactNode } from 'react'

export function DocumentHeader({
  path,
  onClose,
  children
}: {
  path?: string
  onClose: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation('editor')
  return (
    <header className="flex flex-wrap items-center gap-3 border-b-(length:--stroke) border-solid px-4 py-2">
      <Button variant="secondary" size="sm" onClick={onClose}>
        {t('back')}
      </Button>
      <span className="min-w-0 flex-1 truncate font-mono text-sm">{path}</span>
      {children}
    </header>
  )
}
