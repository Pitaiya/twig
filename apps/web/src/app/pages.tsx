import { Link } from '@tanstack/react-router'
import { useTranslation } from '@twig/i18n'
import { Button, EmptyState } from '@twig/ui'
import { CloudAlert, MapPinOff, RotateCw } from 'lucide-react'
import { useEffect } from 'react'

import { Page } from '../shared/page'

/** A page that does not exist, inside the shell so the way back is right there. */
export function NotFoundPage() {
  const { t } = useTranslation('app')
  return (
    <Page>
      <EmptyState
        icon={MapPinOff}
        title={t('notFound.title')}
        description={t('notFound.description')}
        action={
          <Button asChild>
            <Link to="/">{t('notFound.action')}</Link>
          </Button>
        }
      />
    </Page>
  )
}

/** The app broke. Say what, not why: the detail goes to the console. */
export function CrashPage({ error }: { error: unknown }) {
  const { t } = useTranslation('app')
  useEffect(() => console.error(error), [error])
  return (
    <Page>
      <EmptyState
        role="alert"
        tone="danger"
        icon={CloudAlert}
        title={t('crash.title')}
        description={t('crash.description')}
        action={
          <Button variant="secondary" onClick={() => window.location.reload()}>
            <RotateCw aria-hidden strokeWidth={2.25} />
            {t('crash.action')}
          </Button>
        }
      />
    </Page>
  )
}
