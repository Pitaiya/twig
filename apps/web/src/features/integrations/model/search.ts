import { z } from 'zod'

import { categories } from './catalog'

/** The category and the search of the catalog. A wrong value is dropped, never an error. */
export const catalogSearch = z.object({
  category: z.enum(categories).optional().catch(undefined),
  q: z.string().max(80).optional().catch(undefined)
})
export type CatalogSearch = z.infer<typeof catalogSearch>

/**
 * How ms-integrations comes back after the installation on GitHub. A wrong
 * value is dropped, never an error.
 */
export const integrationsSearch = z.object({
  github: z.enum(['connected', 'refused']).optional().catch(undefined)
})
export type IntegrationsSearch = z.infer<typeof integrationsSearch>
