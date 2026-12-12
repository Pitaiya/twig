import { Link, Outlet } from '@tanstack/react-router'
import { useTranslation } from '@twig/i18n'
import { AppShell, navigationLabel, navigationLink } from '@twig/ui'
import { FolderGit2 } from 'lucide-react'

import { SessionActions } from './session-actions'

/** The same shell as the web: navigation on the side, the session at the bottom. */
export function Layout() {
  const { t } = useTranslation('app')
  return (
    <AppShell
      name="Twig"
      title="Twig"
      menuLabel={t('openNavigation')}
      navigation={
        <Link
          to="/"
          activeOptions={{ exact: true, includeSearch: false }}
          className={navigationLink}
          data-tip={t('navigation.repositories')}
        >
          <FolderGit2 aria-hidden strokeWidth={2.25} />
          <span className={navigationLabel}>{t('navigation.repositories')}</span>
        </Link>
      }
      footer={<SessionActions />}
    >
      <Outlet />
    </AppShell>
  )
}
