import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData
} from '@tanstack/react-query'
import {
  answer,
  bulkDebts,
  createDebt,
  deleteDebt,
  listDebts,
  summarizeDebts,
  updateDebt,
  type BulkRequest,
  type Debt,
  type DebtChange,
  type DebtsClient,
  type NewDebt
} from '@twig/api-client'
import { useAuth } from '@twig/feature-auth'
import { useContext } from 'react'

import { toQuery, type DebtSearch } from '../model/search'
import { DebtsContext } from './context'

/** Who is signed in and how to reach the API on their behalf. */
function useCaller() {
  const client = useContext(DebtsContext)
  const email = useAuth().session?.user.email ?? ''
  // The screens that call the API are only drawn when there is a client.
  return { client: client as DebtsClient, email }
}

// Every key carries the person: another one on the same machine sees none of it.
const debtsKey = (email: string, organization: string) => ['debts', email, organization]

export function useDebts(organization: string, search: DebtSearch) {
  const { client, email } = useCaller()
  const query = toQuery(search)
  return useInfiniteQuery({
    queryKey: [...debtsKey(email, organization), query],
    queryFn: ({ pageParam }) =>
      answer(
        listDebts({
          client,
          path: { organization },
          query: { ...query, ...(pageParam && { cursor: pageParam }) }
        })
      ),
    initialPageParam: '',
    getNextPageParam: (page) => page.next_cursor,
    retry: false
  })
}

/** Refreshes every list of the organization after a change. */
function useRefresh(organization: string) {
  const { email } = useCaller()
  const cache = useQueryClient()
  return () => cache.invalidateQueries({ queryKey: debtsKey(email, organization) })
}

export function useCreateDebt(organization: string) {
  const { client } = useCaller()
  const refresh = useRefresh(organization)
  return useMutation({
    mutationFn: (body: NewDebt) => answer(createDebt({ client, path: { organization }, body })),
    onSuccess: refresh
  })
}

export function useUpdateDebt(organization: string) {
  const { client } = useCaller()
  const refresh = useRefresh(organization)
  return useMutation({
    mutationFn: ({ debt, body }: { debt: string; body: DebtChange }) =>
      answer(updateDebt({ client, path: { organization, debt }, body })),
    onSuccess: refresh
  })
}

export function useDeleteDebt(organization: string) {
  const { client } = useCaller()
  const refresh = useRefresh(organization)
  return useMutation({
    mutationFn: (debt: string) => answer(deleteDebt({ client, path: { organization, debt } })),
    onSuccess: refresh
  })
}

/** How many debts each status has, for the counts at the top of the page. */
export function useSummary(organization: string) {
  const { client, email } = useCaller()
  return useQuery({
    queryKey: [...debtsKey(email, organization), 'summary'],
    queryFn: () => answer(summarizeDebts({ client, path: { organization } })),
    retry: false
  })
}

/** The same action on many debts in one call; the service skips what it cannot do. */
export function useBulk(organization: string) {
  const { client } = useCaller()
  const refresh = useRefresh(organization)
  return useMutation({
    mutationFn: (body: BulkRequest) => answer(bulkDebts({ client, path: { organization }, body })),
    onSettled: refresh
  })
}

/** The services of the debts already loaded, to suggest while typing. */
export function useKnownServices(organization: string): string[] {
  const { email } = useCaller()
  const cache = useQueryClient()
  const pages = cache.getQueriesData<InfiniteData<{ debts: Debt[] }>>({
    queryKey: debtsKey(email, organization)
  })
  const services = pages.flatMap(([, data]) =>
    (data?.pages ?? []).flatMap((page) => page.debts.flatMap((debt) => debt.service_ids))
  )
  return [...new Set(services)].sort()
}
