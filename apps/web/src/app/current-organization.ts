import { useLocation, useRouter, useSearch } from '@tanstack/react-router'
import type { Organization } from '@twig/api-client'
import { createContext, use, useContext } from 'react'

import { ProviderContext, useOrganizations } from '../features/organizations'

/** Whether the app runs on demonstration data, in a development build without APIs. */
export const DemoContext = createContext(false)
export const useDemo = () => use(DemoContext)

/**
 * The organizations of the person and the one chosen in the address. An
 * organization in the address that is not one of theirs falls back to the first.
 */
export function useCurrentOrganization() {
  const organizations = useOrganizations()
  const search = useSearch({ strict: false }) as { organization?: string }
  const list = organizations.data
  const current: Organization | undefined =
    list?.find((organization) => organization.id === search.organization) ?? list?.[0]
  return { organizations, list, current }
}

/** Opens the same page for another organization. Filters of the last one are dropped. */
export function useSelectOrganization() {
  const router = useRouter()
  const { pathname } = useLocation()
  return (organization: string) =>
    void router.navigate({ to: pathname, search: { organization } } as never)
}

/** Opens the members of an organization with the invitation already open. */
export function useInvitePeople() {
  const router = useRouter()
  return (organization: string) =>
    void router.navigate({
      to: '/organization',
      search: { organization, tab: 'members', invite: true }
    })
}

/** Whether there is an API for organizations at all. */
export const useHasProvider = () => useContext(ProviderContext) !== null
