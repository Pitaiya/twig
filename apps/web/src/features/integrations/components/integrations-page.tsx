import { Link } from '@tanstack/react-router'
import type { Organization } from '@twig/api-client'
import { useTranslation } from '@twig/i18n'
import { Button, EmptyState, Input, Skeleton, Tabs, TabsList, TabsTrigger, cn } from '@twig/ui'
import { Lock, Search, SearchX } from 'lucide-react'
import { useContext, useId, useState } from 'react'

import { LoadError, Unconfigured } from '../../../shared/failure'
import { Page } from '../../../shared/page'
import { IntegrationsContext } from '../api/context'
import { useInstallations, useRepositories } from '../api/integrations'
import { arrange, catalog, categories, type CatalogEntry, type Category } from '../model/catalog'
import type { CatalogSearch } from '../model/search'
import { IntegrationLogo, IntegrationStatus } from './parts'

export interface IntegrationsPageProps {
  organization: Pick<Organization, 'id' | 'name' | 'role'>
  search: CatalogSearch
  onSearch: (search: CatalogSearch) => void
}

const grid = 'grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1'

function IntegrationCard({
  entry,
  organization,
  connected,
  detail
}: {
  entry: CatalogEntry
  organization: string
  connected: boolean
  detail?: string
}) {
  const { t } = useTranslation('integrations')
  const id = useId()
  return (
    <Link
      aria-label={entry.name}
      aria-describedby={id}
      to="/integrations/$integration"
      params={{ integration: entry.id }}
      search={{ organization }}
      className="frame lip flex flex-col gap-3 rounded-box border-border bg-card p-5 text-foreground no-underline hover:border-input focus-visible:outline-none"
    >
      <span className="flex items-start justify-between gap-2">
        <IntegrationLogo entry={entry} />
        <IntegrationStatus entry={entry} connected={connected} />
      </span>
      <span className="flex flex-col">
        <strong className="text-title font-extrabold">{entry.name}</strong>
        <span className="text-body-sm text-muted-foreground">
          {t(`category.${entry.category}`)}
        </span>
      </span>
      <span
        id={id}
        className={cn('text-body-sm', entry.availability === 'soon' && 'text-muted-foreground')}
      >
        {t(`catalog.${entry.id}.summary`)}
      </span>
      {detail && <span className="mt-auto text-body-sm text-muted-foreground">{detail}</span>}
    </Link>
  )
}

function Catalog({ organization, search, onSearch }: IntegrationsPageProps) {
  const { t } = useTranslation('integrations')
  const installations = useInstallations(organization.id)
  const repositories = useRepositories(organization.id)
  const [query, setQuery] = useState(search.q ?? '')

  if (installations.isPending) {
    return (
      <div className={grid} aria-busy="true">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-44 rounded-box" />
        ))}
      </div>
    )
  }
  if (installations.isError) {
    return (
      <LoadError
        error={installations.error}
        what="integrations"
        onRetry={() => void installations.refetch()}
      />
    )
  }

  const github = installations.data
  const connected = new Set(github.length > 0 ? ['github'] : [])
  const { connected: on, rest } = arrange(catalog, { ...search, q: query }, connected)
  const detail = (entry: CatalogEntry) =>
    entry.id === 'github' && connected.has('github')
      ? `${t('accountCount', { count: github.length })} · ${t('repositoryCount', { count: repositories.data?.length ?? 0 })}`
      : undefined
  const card = (entry: CatalogEntry) => (
    <IntegrationCard
      key={entry.id}
      entry={entry}
      organization={organization.id}
      connected={connected.has(entry.id)}
      detail={detail(entry)}
    />
  )
  const type = (value: string) => {
    setQuery(value)
    onSearch({ ...search, q: value.trim() ? value : undefined })
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          className="max-w-full"
          value={search.category ?? 'all'}
          onValueChange={(value) =>
            onSearch({ ...search, category: value === 'all' ? undefined : (value as Category) })
          }
        >
          <TabsList aria-label={t('category.label')}>
            {(['all', ...categories] as const).map((category) => (
              <TabsTrigger key={category} value={category}>
                {t(`category.${category}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Input
          icon={Search}
          type="search"
          aria-label={t('search')}
          placeholder={t('search')}
          value={query}
          onChange={(event) => type(event.target.value)}
          className="w-64 max-sm:w-full"
        />
      </div>
      {on.length > 0 && (
        <section className="grid gap-4" aria-labelledby="integrations-connected">
          <h2 id="integrations-connected" className="text-title font-extrabold">
            {t('connectedGroup')}
          </h2>
          <div className={grid}>{on.map(card)}</div>
        </section>
      )}
      {rest.length > 0 && (
        <section className="grid gap-4" aria-labelledby="integrations-available">
          <h2 id="integrations-available" className="text-title font-extrabold">
            {t('availableGroup')}
          </h2>
          <div className={grid}>{rest.map(card)}</div>
        </section>
      )}
      {on.length + rest.length === 0 && (
        <EmptyState
          framed
          size="section"
          icon={SearchX}
          title={t('noResult.title')}
          description={t('noResult.description')}
          action={
            <Button variant="secondary" onClick={() => type('')}>
              {t('noResult.action')}
            </Button>
          }
        />
      )}
    </>
  )
}

/** The catalog of integrations of one organization. Members read; owners connect. */
export function IntegrationsPage(props: IntegrationsPageProps) {
  const { t } = useTranslation('integrations')
  const client = useContext(IntegrationsContext)
  const { organization } = props
  return (
    <Page title={t('title')} subtitle={t('subtitle', { organization: organization.name })}>
      {organization.role !== 'owner' && <MembersOnly />}
      {client ? (
        <Catalog {...props} />
      ) : (
        <Unconfigured service="ms-integrations" what="integrations" />
      )}
    </Page>
  )
}

/** Says that a member reads what only owners change. */
export function MembersOnly() {
  const { t } = useTranslation('integrations')
  return (
    <p className="flex items-center gap-2 text-body-sm text-muted-foreground [&>svg]:size-4 [&>svg]:shrink-0">
      <Lock aria-hidden strokeWidth={2.25} />
      {t('membersOnly')}
    </p>
  )
}
