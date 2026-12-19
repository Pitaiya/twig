import type { ServiceNode } from '@twig/knowledge'
import { useTranslation } from '@twig/i18n'
import { cn } from '@twig/ui'

import { CriticalityBadge } from './criticality-badge'

/** The same services as the graph, reachable with the keyboard. */
export function ServiceList(props: {
  services: ServiceNode[]
  selected?: string
  onSelect: (id: string) => void
}) {
  const { t } = useTranslation('graph')
  return (
    <nav aria-label={t('services')} className="grid gap-1">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase">{t('services')}</h2>
      {props.services.length === 0 && (
        <p className="text-sm text-muted-foreground">{t('nothing')}</p>
      )}
      {props.services.map((service) => (
        <button
          key={service.id}
          type="button"
          aria-current={service.id === props.selected || undefined}
          className={cn(
            'flex cursor-pointer items-center justify-between gap-2 rounded-control px-2 py-1 text-left text-sm hover:bg-accent aria-[current]:bg-accent',
            !service.present && 'text-muted-foreground'
          )}
          onClick={() => props.onSelect(service.id)}
        >
          <span className="truncate">{service.id}</span>
          <CriticalityBadge level={service.criticality} present={service.present} />
        </button>
      ))}
    </nav>
  )
}
