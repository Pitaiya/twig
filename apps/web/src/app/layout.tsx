import { Link, Outlet, useSearch } from '@tanstack/react-router'
import { useTranslation } from '@twig/i18n'
import { AppShell, DevNotice, navigationLabel, navigationLink } from '@twig/ui'
import { Building2, ListTodo, Plug } from 'lucide-react'

import { NotifyProvider } from '../shared/notify-provider'
import { useDemo } from './current-organization'
import { OrganizationSwitcher, PersonMenu } from './sidebar'

const pages = [
  { to: '/', name: 'navigation.debts', icon: ListTodo },
  { to: '/integrations', name: 'navigation.integrations', icon: Plug },
  { to: '/organization', name: 'navigation.organization', icon: Building2 }
] as const

function Shell() {
  const { t } = useTranslation('app')
  const demo = useDemo()
  // The organization goes with the person from page to page.
  const { organization } = useSearch({ strict: false }) as { organization?: string }
  return (
    <AppShell
      title="Twig"
      menuLabel={t('openNavigation')}
      top={<OrganizationSwitcher />}
      navigation={pages.map(({ to, name, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          search={organization ? { organization } : {}}
          activeOptions={{ exact: to === '/', includeSearch: false }}
          className={navigationLink}
          data-tip={t(name)}
        >
          <Icon aria-hidden strokeWidth={2.25} />
          <span className={navigationLabel}>{t(name)}</span>
        </Link>
      ))}
      footer={
        <>
          {demo && <DevNotice>{t('demo')}</DevNotice>}
          <PersonMenu />
        </>
      }
    >
      <Outlet />
    </AppShell>
  )
}

export function Layout() {
  return (
    <NotifyProvider>
      <Shell />
    </NotifyProvider>
  )
}
