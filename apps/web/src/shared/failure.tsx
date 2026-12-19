import { useTranslation } from '@twig/i18n'
import { Alert, Button, EmptyState, Spinner } from '@twig/ui'
import { CloudAlert, KeyRound, RotateCw, WifiOff } from 'lucide-react'
import { useEffect } from 'react'

import { ApiError } from '@twig/api-client'

import { kindOf } from './failure-kind'

/** The failure of an action, next to where it happened. */
export function Failure({
  error,
  known = {}
}: {
  error: Error | null
  /** Explains the statuses the action expects, such as 409. */
  known?: Partial<Record<number, string>>
}) {
  const { t } = useTranslation('shared')
  if (!error) return null
  const expected = error instanceof ApiError ? known[error.status] : undefined
  return <Alert tone="error">{expected ?? t(`failure.${kindOf(error)}`)}</Alert>
}

/**
 * Content that did not load, in its place (DESIGN.md › Error state). Offline,
 * it tries again by itself when the connection comes back.
 */
export function LoadError({
  error,
  what,
  onRetry
}: {
  error: Error | null
  /** What did not load, as `shared:load.what.*`. */
  what: string
  onRetry: () => void
}) {
  const { t } = useTranslation('shared')
  const kind = error ? kindOf(error) : 'server'

  useEffect(() => {
    if (kind !== 'offline') return
    window.addEventListener('online', onRetry)
    return () => window.removeEventListener('online', onRetry)
  }, [kind, onRetry])

  if (kind === 'offline') {
    return (
      <EmptyState
        framed
        size="section"
        role="status"
        icon={WifiOff}
        title={t('load.offline.title')}
        description={t('load.offline.description', { what: t(`load.what.${what}`) })}
        action={
          <span className="inline-flex items-center gap-2 text-body-sm text-muted-foreground">
            <Spinner />
            {t('load.offline.waiting')}
          </span>
        }
      />
    )
  }
  if (kind === 'session') {
    return (
      <EmptyState
        framed
        size="section"
        role="alert"
        icon={KeyRound}
        title={t('load.session.title')}
        description={t('load.session.description')}
        action={
          <Button onClick={() => window.location.reload()}>{t('load.session.action')}</Button>
        }
      />
    )
  }
  return (
    <EmptyState
      framed
      size="section"
      role="alert"
      tone="danger"
      icon={CloudAlert}
      title={t('load.server.title', { what: t(`load.what.${what}`) })}
      description={t('load.server.description')}
      action={
        <Button variant="secondary" onClick={onRetry}>
          <RotateCw aria-hidden strokeWidth={2.25} />
          {t('retry')}
        </Button>
      }
    />
  )
}

/**
 * A service the app has no address for. In production it reads as a failure
 * of ours; in development the detail goes to the console and the sidebar.
 */
export function Unconfigured({ service, what }: { service: string; what: string }) {
  useEffect(() => {
    if (import.meta.env.DEV) console.warn(`twig: no address for ${service}.`)
  }, [service])
  return <LoadError error={null} what={what} onRetry={() => window.location.reload()} />
}
