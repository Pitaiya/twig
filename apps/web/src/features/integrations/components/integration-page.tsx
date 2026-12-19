import { Link } from '@tanstack/react-router'
import type {
  GithubInstallation,
  Organization,
  Repository,
  RepositorySettings
} from '@twig/api-client'
import { useTranslation } from '@twig/i18n'
import { Alert, Badge, BrandIcon, Button, EmptyState, Skeleton, Switch } from '@twig/ui'
import {
  ArrowLeft,
  ArrowUpRight,
  CircleCheck,
  Eye,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldCheck,
  SquareKanban,
  Unplug,
  type LucideIcon
} from 'lucide-react'
import { useContext, type ReactNode } from 'react'

import { Failure, LoadError, Unconfigured } from '../../../shared/failure'
import { useNotify, useSoon } from '../../../shared/notify'
import { Page, Row, Rows } from '../../../shared/page'
import { IntegrationsContext } from '../api/context'
import {
  useInstallations,
  useRepositories,
  useRequestInstallation,
  useUpdateSettings
} from '../api/integrations'
import { findIntegration, type Ability, type CatalogEntry } from '../model/catalog'
import type { IntegrationsSearch } from '../model/search'
import { MembersOnly } from './integrations-page'
import { IntegrationLogo, IntegrationStatus } from './parts'

export interface IntegrationPageProps {
  id: string
  organization: Pick<Organization, 'id' | 'name' | 'role'>
  search: IntegrationsSearch
  /** Takes the person to GitHub, out of the app. */
  openExternal: (url: string) => void
}

const abilityIcons: Record<Ability, LucideIcon> = {
  read: Eye,
  comment: MessageSquare,
  check: CircleCheck,
  createTasks: SquareKanban,
  readTasks: RefreshCw
}

const switches = ['pull_request_comments', 'check_run'] as const satisfies Array<
  keyof RepositorySettings
>

const icon = (Icon: LucideIcon) => <Icon aria-hidden strokeWidth={2.25} />

function Block({
  title,
  action,
  children
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-title font-extrabold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function Back({ organization }: { organization: string }) {
  const { t } = useTranslation('integrations')
  return (
    <Link
      to="/integrations"
      search={{ organization }}
      className="inline-flex w-fit items-center gap-2 text-label font-bold text-muted-foreground no-underline hover:text-foreground [&>svg]:size-4"
    >
      <ArrowLeft aria-hidden strokeWidth={2.25} />
      {t('back')}
    </Link>
  )
}

function Accounts({
  installations,
  repositories
}: {
  installations: GithubInstallation[]
  repositories: Repository[]
}) {
  const { t } = useTranslation('integrations')
  return (
    <>
      <Rows>
        {installations.map((installation) => (
          <Row
            key={installation.id}
            icon={<BrandIcon brand="github" />}
            title={installation.account}
            description={`${t(`github.accountType.${installation.account_type}`)} · ${t(
              'repositoryCount',
              {
                count: repositories.filter((r) => r.installation_id === installation.id).length
              }
            )}`}
          >
            {installation.status === 'suspended' && (
              <Badge tone="high">{t('github.suspended')}</Badge>
            )}
          </Row>
        ))}
      </Rows>
      {installations.some((installation) => installation.status === 'suspended') && (
        <p className="text-body-sm text-muted-foreground">{t('github.suspendedHint')}</p>
      )}
    </>
  )
}

function RepositoryTable({ organization, owner }: { organization: string; owner: boolean }) {
  const { t } = useTranslation('integrations')
  const notify = useNotify()
  const repositories = useRepositories(organization)
  const update = useUpdateSettings(organization)

  if (repositories.isPending) return <Skeleton className="h-40 rounded-box" />
  if (repositories.isError) {
    return (
      <LoadError
        error={repositories.error}
        what="repositories"
        onRetry={() => void repositories.refetch()}
      />
    )
  }
  if (repositories.data.length === 0) {
    return <p className="text-body-sm text-muted-foreground">{t('repositories.none')}</p>
  }
  return (
    <>
      <Failure error={update.error} known={{ 403: t('ownersOnly') }} />
      <div className="frame relative overflow-x-auto rounded-box border-border bg-card">
        <table className="w-full border-collapse text-body-sm">
          <thead>
            <tr className="text-left text-label-sm text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-bold">
                {t('repositories.name')}
              </th>
              {switches.map((name) => (
                <th key={name} scope="col" className="w-36 px-4 py-3 font-bold">
                  {t(`repositories.${name}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {repositories.data.map((repository) => {
              const busy = update.isPending && update.variables.repository === repository.id
              return (
                <tr
                  key={repository.id}
                  className="border-t-(length:--stroke) border-solid border-border"
                >
                  <th scope="row" className="px-4 py-3 text-left font-mono font-normal break-all">
                    {repository.full_name}
                  </th>
                  {switches.map((name) => (
                    <td key={name} className="px-4 py-3">
                      <Switch
                        aria-label={t(`repositories.${name}For`, {
                          repository: repository.full_name
                        })}
                        checked={repository.settings[name]}
                        disabled={!owner || busy}
                        onCheckedChange={(checked) =>
                          update.mutate(
                            { repository: repository.id, body: { [name]: checked } },
                            {
                              onSuccess: () =>
                                notify(
                                  t('repositories.saved', { repository: repository.full_name })
                                )
                            }
                          )
                        }
                      />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-body-sm text-muted-foreground">{t('repositories.note')}</p>
    </>
  )
}

function Summary({ items }: { items: Array<[string, ReactNode]> }) {
  const { t } = useTranslation('integrations')
  return (
    <aside aria-label={t('summary')} className="frame h-fit rounded-box border-border bg-card p-5">
      <dl className="m-0 grid gap-4">
        {items.map(([term, value]) => (
          <div key={term} className="grid gap-1">
            <dt className="text-label-sm font-bold text-muted-foreground">{term}</dt>
            <dd className="m-0 text-body">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

function Detail({
  entry,
  organization,
  search,
  openExternal
}: IntegrationPageProps & { entry: CatalogEntry }) {
  const { t, i18n } = useTranslation('integrations')
  const shared = useTranslation('shared').t
  const soon = useSoon()
  const owner = organization.role === 'owner'
  const github = entry.id === 'github'
  const installations = useInstallations(organization.id)
  const repositories = useRepositories(organization.id)
  const request = useRequestInstallation(organization.id)

  if (github && installations.isPending) return <Skeleton className="h-96 rounded-box" />
  if (github && installations.isError) {
    return (
      <LoadError
        error={installations.error}
        what="integrations"
        onRetry={() => void installations.refetch()}
      />
    )
  }

  const accounts = github ? (installations.data ?? []) : []
  const connected = accounts.length > 0
  const connect = () =>
    github
      ? request.mutate(undefined, { onSuccess: (url) => openExternal(url) })
      : soon('integration')
  const since = accounts
    .map((installation) => installation.created_at)
    .sort()
    .at(0)

  const headAction =
    entry.availability === 'soon' || connected || !owner ? null : (
      <Button onClick={connect} loading={request.isPending}>
        {t('connect')}
      </Button>
    )
  const status = connected
    ? t('connected')
    : entry.availability === 'soon'
      ? shared('comingSoon')
      : t('notConnected')

  return (
    <>
      {search.github === 'refused' && github && (
        <Alert tone="error">
          <span className="grid justify-items-start gap-2">
            {t('github.refused')}
            {owner && (
              <Button variant="secondary" size="sm" onClick={connect}>
                {shared('retry')}
              </Button>
            )}
          </span>
        </Alert>
      )}
      {search.github === 'connected' && github && (
        <Alert tone="success">{t('github.connected')}</Alert>
      )}
      <header className="flex flex-wrap items-center gap-4">
        <IntegrationLogo entry={entry} large />
        <div className="min-w-0 flex-1">
          <h1 className="flex flex-wrap items-center gap-3 text-heading font-extrabold">
            {entry.name}
            <IntegrationStatus entry={entry} connected={connected} />
          </h1>
          <p className="mt-1 text-body text-muted-foreground">{t(`catalog.${entry.id}.summary`)}</p>
        </div>
        {headAction}
      </header>
      {!owner && entry.availability !== 'soon' && <MembersOnly />}
      <Failure error={request.error} known={{ 403: t('ownersOnly') }} />

      <div className="grid grid-cols-[minmax(0,1fr)_17.5rem] items-start gap-8 max-lg:grid-cols-[minmax(0,1fr)]">
        <div className="grid gap-8">
          <Block title={t('about')}>
            <p className="text-body">
              {entry.availability === 'soon' ? t('soonAbout') : t(`catalog.${entry.id}.about`)}
            </p>
          </Block>
          {entry.abilities.length > 0 && (
            <Block title={t('can')}>
              <Rows>
                {entry.abilities.map((ability) => (
                  <Row
                    key={ability}
                    icon={icon(abilityIcons[ability])}
                    title={t(`ability.${ability}`)}
                  />
                ))}
                <Row icon={icon(ShieldCheck)} title={t(`catalog.${entry.id}.never`)} />
              </Rows>
            </Block>
          )}
          {github && (
            <Block
              title={t('github.accounts')}
              action={
                owner &&
                connected && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={connect}
                    loading={request.isPending}
                  >
                    {icon(Plus)}
                    {t('github.connectMore')}
                  </Button>
                )
              }
            >
              {connected ? (
                <Accounts installations={accounts} repositories={repositories.data ?? []} />
              ) : (
                <p className="text-body-sm text-muted-foreground">{t('github.none')}</p>
              )}
            </Block>
          )}
          {github && connected && (
            <Block title={t('repositories.title')}>
              <RepositoryTable organization={organization.id} owner={owner} />
            </Block>
          )}
          {github && connected && owner && (
            <Block title={t('github.disconnect')}>
              <Rows danger>
                <Row
                  icon={icon(Unplug)}
                  title={t('github.disconnectTitle')}
                  description={t('github.disconnectAbout')}
                >
                  <Button
                    variant="secondary"
                    size="sm"
                    className="text-destructive"
                    onClick={() => openExternal('https://github.com/settings/installations')}
                  >
                    {t('github.disconnectAction')}
                    {icon(ArrowUpRight)}
                  </Button>
                </Row>
              </Rows>
            </Block>
          )}
        </div>
        <Summary
          items={[
            [t('status'), status],
            [t('category.label'), t(`category.${entry.category}`)],
            ...(connected
              ? ([
                  [t('accounts'), t('accountCount', { count: accounts.length })],
                  [
                    t('repositories.title'),
                    t('repositoryCount', { count: repositories.data?.length ?? 0 })
                  ],
                  ...(since
                    ? [
                        [
                          t('since'),
                          new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(
                            new Date(since)
                          )
                        ]
                      ]
                    : [])
                ] as Array<[string, ReactNode]>)
              : [])
          ]}
        />
      </div>
    </>
  )
}

/** One integration: what it does, what it may do, and its settings in the organization. */
export function IntegrationPage(props: IntegrationPageProps) {
  const { t } = useTranslation('integrations')
  const client = useContext(IntegrationsContext)
  const entry = findIntegration(props.id)
  const back = <Back organization={props.organization.id} />

  if (!entry) {
    return (
      <Page lead={back}>
        <EmptyState
          framed
          size="section"
          icon={Unplug}
          title={t('unknown.title')}
          description={t('unknown.description')}
          action={
            <Button asChild variant="secondary">
              <Link to="/integrations" search={{ organization: props.organization.id }}>
                {t('unknown.action')}
              </Link>
            </Button>
          }
        />
      </Page>
    )
  }
  return (
    <Page lead={back}>
      {client ? (
        <Detail {...props} entry={entry} />
      ) : (
        <Unconfigured service="ms-integrations" what="integrations" />
      )}
    </Page>
  )
}
