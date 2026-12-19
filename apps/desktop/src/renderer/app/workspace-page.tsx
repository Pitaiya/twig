import { getRouteApi, useBlocker } from '@tanstack/react-router'
import { useAuth } from '@twig/feature-auth'
import { useTranslation } from '@twig/i18n'
import type { GraphData } from '@twig/knowledge'
import { Alert } from '@twig/ui'
import { useContext, type ReactNode } from 'react'

import { DocumentView, useUnsaved } from '../features/editor'
import {
  GraphCanvas,
  GraphFilters,
  ServiceList,
  filterServices,
  visibleGraph
} from '../features/graph'
import { ServicePanel } from '../features/knowledge'
import {
  OrganizationApiContext,
  OrganizationSummary,
  SourcePicker,
  useOrganizationGraph
} from '../features/organization'
import { OpenRepository, RepositoryList, useWorkspace } from '../features/workspace'
import { OrganizationDocument } from './organization-document'
import type { Search } from './search'

const route = getRouteApi('/')

function useGo() {
  const navigate = route.useNavigate()
  return (change: Search, replace = false) =>
    void navigate({ to: '.', search: (current: Search) => ({ ...current, ...change }), replace })
}

/** The source picker, for someone who can reach the organizations. */
function useSource() {
  const { session } = useAuth()
  const apis = useContext(OrganizationApiContext)
  const search = route.useSearch()
  const go = useGo()
  const reachable = Boolean(session && apis)
  const picker = reachable ? (
    <SourcePicker
      organization={search.org}
      // Another source has other services and documents.
      onChange={(org) => go({ org, service: undefined, doc: undefined })}
    />
  ) : null
  return { picker, organization: reachable ? search.org : undefined }
}

function Status({ children, tone }: { children: ReactNode; tone?: 'error' }) {
  return tone ? (
    <div className="p-6">
      <Alert tone="error">{children}</Alert>
    </div>
  ) : (
    <p role="status" className="p-6">
      {children}
    </p>
  )
}

/** The sidebar, graph and panel, around the graph of either source. */
function GraphLayout({
  graph,
  sources,
  document
}: {
  graph: GraphData
  /** What the sidebar shows above the filters. */
  sources: ReactNode
  /** The open document, drawn in place of the graph. */
  document: (id: string, close: () => void) => ReactNode
}) {
  const { t } = useTranslation('app')
  const search = route.useSearch()
  const go = useGo()
  const select = (service?: string) => go({ service, doc: undefined })
  const open = (doc?: string) => go({ doc, service: doc?.split(':')[0] ?? search.service })
  const filters = {
    search: search.q ?? '',
    criticalities: search.criticality ?? [],
    relations: search.relation ?? []
  }

  return (
    <div className="flex h-full min-h-0">
      <aside
        aria-label={t('sidebar')}
        className="flex w-64 shrink-0 flex-col gap-4 overflow-auto border-r-(length:--stroke) border-solid p-3"
      >
        {sources}
        <GraphFilters
          filters={filters}
          onChange={(next) =>
            go(
              {
                q: next.search || undefined,
                criticality: next.criticalities.length ? next.criticalities : undefined,
                relation: next.relations.length ? next.relations : undefined
              },
              true
            )
          }
        />
        <ServiceList
          services={filterServices(graph, filters)}
          selected={search.service}
          onSelect={select}
        />
      </aside>
      <div className="min-w-0 flex-1">
        {search.doc ? (
          document(search.doc, () => go({ doc: undefined }))
        ) : (
          <GraphCanvas
            view={visibleGraph(graph, filters, search.service)}
            onSelectService={select}
            onOpenDocument={open}
          />
        )}
      </div>
      {search.service && (
        <ServicePanel
          graph={graph}
          service={search.service}
          document={search.doc}
          onOpenDocument={open}
          onSelectService={select}
          onClose={() => select(undefined)}
        />
      )}
    </div>
  )
}

function LocalWorkspace({ picker }: { picker: ReactNode }) {
  const { t } = useTranslation('app')
  const workspace = useWorkspace()

  if (workspace.isPending) return <Status>{t('reading')}</Status>
  if (workspace.isError) return <Status tone="error">{t('readFailed')}</Status>

  const { repositories, graph } = workspace.data
  if (repositories.length === 0) {
    return (
      <section className="grid max-w-md justify-items-start gap-3 p-6">
        <h1 className="text-xl font-semibold">{t('empty.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('empty.hint')}</p>
        <OpenRepository />
        {picker && <div className="w-full">{picker}</div>}
      </section>
    )
  }
  return (
    <GraphLayout
      graph={graph}
      sources={
        <>
          {picker}
          <RepositoryList snapshot={workspace.data} />
        </>
      }
      document={(id, close) => <DocumentView id={id} onClose={close} />}
    />
  )
}

function OrganizationWorkspace({
  organization,
  picker
}: {
  organization: string
  picker: ReactNode
}) {
  const { t } = useTranslation('app')
  const remote = useOrganizationGraph(organization)

  if (remote.isPending) return <Status>{t('remote.loading')}</Status>
  if (remote.isError) {
    return (
      <section className="grid max-w-md gap-3 p-6">
        <Alert tone="error">{t('remote.graphFailed')}</Alert>
        {picker}
      </section>
    )
  }
  const { graph, repositories, at } = remote.data
  return (
    <GraphLayout
      graph={graph}
      sources={
        <>
          {picker}
          <OrganizationSummary repositories={repositories} at={at} problems={graph.problems} />
        </>
      }
      document={(id, close) => (
        <OrganizationDocument organization={organization} id={id} onClose={close} />
      )}
    />
  )
}

/** Puts the features of the workspace together; the address holds the view. */
export function WorkspacePage() {
  const { confirmLeave } = useUnsaved()
  const { picker, organization } = useSource()

  // Only leaving the document asks; filters change the address around it.
  useBlocker({
    enableBeforeUnload: false,
    shouldBlockFn: async ({ current, next }) => {
      const stays =
        next.pathname === current.pathname &&
        (next.search as Search).doc === (current.search as Search).doc
      return !stays && !(await confirmLeave())
    }
  })

  return organization ? (
    <OrganizationWorkspace key={organization} organization={organization} picker={picker} />
  ) : (
    <LocalWorkspace picker={picker} />
  )
}
