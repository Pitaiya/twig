import type { ListDebtsData } from '@twig/api-client'
import { z } from 'zod'

import { serviceIdPattern, severities } from './debt'
import { kinds } from './view'

/** A value from the address that is wrong is dropped, never an error. */
const optional = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined)

export const statusFilters = ['open', 'accepted', 'resolved', 'all'] as const
export type StatusFilter = (typeof statusFilters)[number]

/** The filters of the list, as the address keeps them. */
export const debtSearch = z.object({
  status: optional(z.enum(statusFilters)),
  severity: optional(z.enum(severities)),
  origin: optional(z.enum(['scan', 'manual'])),
  service: optional(z.string().regex(serviceIdPattern)),
  kind: optional(z.enum(kinds))
})
export type DebtSearch = z.infer<typeof debtSearch>

/** Without a status in the address, the list shows what is still open. */
export const shownStatus = (search: DebtSearch): StatusFilter => search.status ?? 'open'

/** The query of the API for the filters of the address. */
export function toQuery(search: DebtSearch): NonNullable<ListDebtsData['query']> {
  const status = shownStatus(search)
  return {
    ...(status !== 'all' && { status }),
    ...(search.severity && { severity: search.severity }),
    ...(search.origin && { origin: search.origin }),
    ...(search.service && { service: search.service }),
    ...(search.kind && { kind: search.kind })
  }
}

/** Whether any filter beyond the status is on. */
export const filtered = (search: DebtSearch) =>
  Boolean(search.severity || search.origin || search.service || search.kind)
