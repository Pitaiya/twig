import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
  type RouterHistory
} from '@tanstack/react-router'
import { useTranslation } from '@twig/i18n'
import { z } from 'zod'

import { DebtsPage, debtSearch } from '../features/debts'
import {
  catalogSearch,
  IntegrationPage,
  IntegrationsPage,
  integrationsSearch
} from '../features/integrations'
import { OrganizationPage } from '../features/organizations'
import { SettingsPage, settingsSearch } from '../features/settings'
import { Layout } from './layout'
import { OrganizationScope } from './organization-scope'
import { CrashPage, NotFoundPage } from './pages'

export interface RouterContext {
  /** Takes the person out of the app, as to install the GitHub App. */
  openExternal: (url: string) => void
}

// The organization a page is about. A wrong value is dropped, never an error.
const organizationSearch = z.object({
  organization: z
    .string()
    .regex(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/)
    .optional()
    .catch(undefined)
})

/** The search of a page without the organization, which the scope reads. */
function withoutOrganization<T extends { organization?: string }>(
  search: T
): Omit<T, 'organization'> {
  const rest: Partial<T> = { ...search }
  delete rest.organization
  return rest as Omit<T, 'organization'>
}

export function createAppRouter(context: RouterContext, history?: RouterHistory) {
  const root = createRootRouteWithContext<RouterContext>()({
    component: Layout,
    notFoundComponent: NotFoundPage,
    errorComponent: CrashPage
  })

  const debts = createRoute({
    getParentRoute: () => root,
    path: '/',
    validateSearch: organizationSearch.extend(debtSearch.shape),
    component: function Debts() {
      const { t } = useTranslation('app')
      const filters = withoutOrganization(debts.useSearch())
      const navigate = debts.useNavigate()
      return (
        <OrganizationScope title={t('debts.title')}>
          {(current) => (
            <DebtsPage
              organization={current.id}
              search={filters}
              onSearch={(next) => void navigate({ search: { ...next, organization: current.id } })}
            />
          )}
        </OrganizationScope>
      )
    }
  })

  const integrations = createRoute({
    getParentRoute: () => root,
    path: '/integrations',
    validateSearch: organizationSearch.extend(catalogSearch.shape).extend(integrationsSearch.shape),
    // GitHub comes back to the catalog; what it says belongs to the page of GitHub.
    beforeLoad: ({ search }) => {
      if (!search.github) return
      throw redirect({
        to: '/integrations/$integration',
        params: { integration: 'github' },
        search: { organization: search.organization, github: search.github }
      })
    },
    component: function Integrations() {
      const { t } = useTranslation('app')
      // No `github` here: beforeLoad took it to the page of GitHub.
      const search = withoutOrganization(integrations.useSearch())
      const navigate = integrations.useNavigate()
      return (
        <OrganizationScope title={t('integrations.title')}>
          {(current) => (
            <IntegrationsPage
              organization={current}
              search={search}
              onSearch={(next) =>
                void navigate({ search: { ...next, organization: current.id }, replace: true })
              }
            />
          )}
        </OrganizationScope>
      )
    }
  })

  const integration = createRoute({
    getParentRoute: () => root,
    path: '/integrations/$integration',
    validateSearch: organizationSearch.extend(integrationsSearch.shape),
    component: function Integration() {
      const { t } = useTranslation('app')
      const { integration: id } = integration.useParams()
      const search = withoutOrganization(integration.useSearch())
      const { openExternal } = integration.useRouteContext()
      return (
        <OrganizationScope title={t('integrations.title')}>
          {(current) => (
            <IntegrationPage
              id={id}
              organization={current}
              search={search}
              openExternal={openExternal}
            />
          )}
        </OrganizationScope>
      )
    }
  })

  const organization = createRoute({
    getParentRoute: () => root,
    path: '/organization',
    validateSearch: organizationSearch.extend({
      tab: z.enum(['general', 'members']).optional().catch(undefined),
      invite: z.boolean().optional().catch(undefined)
    }),
    component: function Organization() {
      const { t } = useTranslation('app')
      const { tab = 'general', invite } = organization.useSearch()
      const navigate = organization.useNavigate()
      return (
        <OrganizationScope title={t('organization.title')}>
          {(current) => (
            <OrganizationPage
              organization={current}
              tab={tab}
              onTab={(next) =>
                void navigate({ search: { organization: current.id, tab: next }, replace: true })
              }
              inviting={invite === true}
              onInviting={(open) =>
                void navigate({
                  search: { organization: current.id, tab: 'members', invite: open || undefined },
                  replace: true
                })
              }
            />
          )}
        </OrganizationScope>
      )
    }
  })

  // The old list of organizations now lives in the switcher.
  const organizations = createRoute({
    getParentRoute: () => root,
    path: '/organizations',
    beforeLoad: () => {
      throw redirect({ to: '/organization' })
    }
  })

  const settings = createRoute({
    getParentRoute: () => root,
    path: '/settings',
    validateSearch: settingsSearch,
    component: function Settings() {
      const { tab = 'profile' } = settings.useSearch()
      const navigate = settings.useNavigate()
      return (
        <SettingsPage
          tab={tab}
          onTab={(next) => void navigate({ search: { tab: next }, replace: true })}
        />
      )
    }
  })

  const routeTree = root.addChildren([
    debts,
    integrations,
    integration,
    organization,
    organizations,
    settings
  ])
  return createRouter({ routeTree, history, context })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
