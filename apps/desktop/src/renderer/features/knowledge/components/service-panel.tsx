import type { GraphData } from '@twig/knowledge'
import { useTranslation } from '@twig/i18n'
import { Badge, Button, cn } from '@twig/ui'
import { X } from 'lucide-react'

export interface ServicePanelProps {
  graph: GraphData
  service: string
  document?: string
  onOpenDocument: (id: string) => void
  onSelectService: (id: string) => void
  onClose: () => void
}

const entry =
  'cursor-pointer rounded-control px-2 py-1 text-left text-sm hover:bg-accent aria-[current]:bg-accent'

/** The documents of a service and the services around it. */
export function ServicePanel(props: ServicePanelProps) {
  const { t } = useTranslation('knowledge')
  const { graph, service } = props
  const documents = graph.documents
    .filter((node) => node.service === service)
    .sort((a, b) => a.title.localeCompare(b.title))
  const relations = graph.serviceEdges.filter((edge) => [edge.from, edge.to].includes(service))

  return (
    <aside
      aria-label={t('panel', { service })}
      className="flex w-72 shrink-0 flex-col gap-4 overflow-auto border-l-(length:--stroke) border-solid p-3"
    >
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold">{service}</h2>
        <Button variant="ghost" size="icon" aria-label={t('close')} onClick={props.onClose}>
          <X className="size-4" aria-hidden />
        </Button>
      </div>

      <section className="grid gap-1">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase">{t('documents')}</h3>
        {documents.length === 0 && <p className="text-sm text-muted-foreground">{t('none')}</p>}
        {documents.map((node) => (
          <button
            key={node.id}
            type="button"
            disabled={!node.present}
            aria-current={node.id === props.document || undefined}
            className={cn(entry, 'flex items-center justify-between gap-2 disabled:opacity-50')}
            onClick={() => props.onOpenDocument(node.id)}
          >
            <span className="min-w-0 truncate">{node.title}</span>
            <Badge tone="neutral">{node.type ? t(`type.${node.type}`) : t('missing')}</Badge>
          </button>
        ))}
      </section>

      {relations.length > 0 && (
        <section className="grid gap-1">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase">{t('related')}</h3>
          {relations.map((edge) => {
            const outgoing = edge.from === service
            const other = outgoing ? edge.to : edge.from
            return (
              <button
                key={`${edge.from} ${edge.relation} ${edge.to}`}
                type="button"
                className={entry}
                onClick={() => props.onSelectService(other)}
              >
                {t(`${outgoing ? 'outgoing' : 'incoming'}.${edge.relation}`, { service: other })}
              </button>
            )
          })}
        </section>
      )}
    </aside>
  )
}
