import { criticalities, relations } from '@twig/knowledge'
import { z } from 'zod'

// The address is input like any other: what does not fit is dropped.
const optional = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined)

const search = z.object({
  /** The organization whose graph is shown; without it, this machine's. */
  org: optional(z.string().regex(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/)),
  service: optional(z.string()),
  doc: optional(z.string()),
  q: optional(z.string()),
  criticality: optional(z.array(z.enum(criticalities))),
  relation: optional(z.array(z.enum(relations)))
})

export type Search = z.infer<typeof search>

export const readSearch = (raw: Record<string, unknown>): Search => search.parse(raw)
