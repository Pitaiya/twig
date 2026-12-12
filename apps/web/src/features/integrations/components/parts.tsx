import { useTranslation } from '@twig/i18n'
import { Badge, BrandIcon, cn } from '@twig/ui'

import type { CatalogEntry } from '../model/catalog'

/** The mark of a tool in a raised square. */
export function IntegrationLogo({
  entry,
  large = false
}: {
  entry: CatalogEntry
  large?: boolean
}) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-control bg-popover text-foreground',
        large ? 'size-14' : 'size-11',
        entry.availability === 'soon' && 'text-muted-foreground'
      )}
    >
      <BrandIcon brand={entry.id} className={large ? 'size-7' : 'size-6'} />
    </span>
  )
}

/** Connected, coming soon, or nothing to say. */
export function IntegrationStatus({
  entry,
  connected
}: {
  entry: CatalogEntry
  connected: boolean
}) {
  const { t } = useTranslation('integrations')
  const shared = useTranslation('shared').t
  if (connected) return <Badge tone="success">{t('connected')}</Badge>
  if (entry.availability === 'soon') return <Badge>{shared('comingSoon')}</Badge>
  return null
}
