import { parse } from 'yaml'
import { z } from 'zod'

/** Something in a file that could not be used as written. */
export interface Problem {
  code:
    | 'no-manifest'
    | 'invalid-yaml'
    | 'invalid-field'
    | 'duplicate-service'
    | 'duplicate-document'
    | 'service-mismatch'
    | 'unknown-interface'
  field?: string
}

export const identifier = z.string().regex(/^[a-z][a-z0-9-]*$/)
export const text = z.string().refine((value) => value.trim() !== '')

const mapping = z.record(z.string(), z.unknown())

export type Mapping = Record<string, unknown>

/** The top level of a YAML text: a mapping, something else, or not YAML. */
export function readYaml(source: string): { values?: Mapping; broken: boolean } {
  try {
    const found = mapping.safeParse(parse(source))
    return { values: found.data, broken: false }
  } catch {
    return { broken: true }
  }
}

/** Reads fields one at a time, noting the ones that cannot be used. */
export function fieldReader(problems: Problem[]) {
  const invalid = (field: string) => {
    problems.push({ code: 'invalid-field', field })
  }
  return {
    invalid,
    read<T>(field: string, schema: z.ZodType<T>, value: unknown, otherwise: T): T {
      const found = schema.safeParse(value)
      if (found.success) return found.data
      invalid(field)
      return otherwise
    },
    /** The valid entries of an optional list. */
    list<T>(field: string, entry: z.ZodType<T>, value: unknown): T[] {
      if (value === undefined || value === null) return []
      if (!Array.isArray(value)) {
        invalid(field)
        return []
      }
      const found = value.map((item) => entry.safeParse(item))
      if (found.some((item) => !item.success)) invalid(field)
      return found.flatMap((item) => (item.success ? [item.data] : []))
    }
  }
}
