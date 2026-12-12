// Reads the frontmatter of a context document, as described by the sdk-writer.
import { z } from 'zod'

import { splitFrontmatter } from './frontmatter'
import { fieldReader, identifier, readYaml, text, type Problem } from './values'

export const documentTypes = ['service', 'runbook', 'interface'] as const
export const documentStatuses = ['draft', 'active', 'deprecated'] as const
export const relations = ['depends_on', 'affects', 'documents'] as const

export type DocumentType = (typeof documentTypes)[number]
export type DocumentStatus = (typeof documentStatuses)[number]
export type Relation = (typeof relations)[number]

export interface Note {
  id: string
  type: DocumentType
  title: string
  service: string
  status: DocumentStatus
  tags: string[]
  owners: string[]
  links: { relation: Relation; target: string }[]
  alerts: string[]
  interface?: string
  direction?: 'exposes' | 'consumes'
  spec?: string
}

const reference = z.string().regex(/^[a-z][a-z0-9-]*(:[a-z][a-z0-9-]*)?$/)
const direction = z.enum(['exposes', 'consumes'])
const required = {
  id: identifier,
  type: z.enum(documentTypes),
  title: text,
  service: identifier
}

const isRelation = (name: string): name is Relation => relations.includes(name as Relation)

/**
 * The context document in a Markdown file. A file without `id` and `type` in
 * its frontmatter is ordinary documentation: no note and no problem.
 */
export function readNote(source: string): { note?: Note; problems: Problem[] } {
  const header = splitFrontmatter(source).header.replace(/^\uFEFF/, '')
  if (!header) return { note: undefined, problems: [] }

  const yaml = header.replace(/^---\r?\n/, '').replace(/---(\r?\n)?$/, '')
  const { values, broken } = readYaml(yaml)
  if (broken) return { note: undefined, problems: [{ code: 'invalid-yaml' }] }
  if (!values || values.id === undefined || values.type === undefined) {
    return { note: undefined, problems: [] }
  }

  const problems: Problem[] = []
  const fields = fieldReader(problems)
  const identity = z.object(required).safeParse(values)
  if (!identity.success) {
    for (const [name, schema] of Object.entries(required)) {
      if (!schema.safeParse(values[name]).success) fields.invalid(name)
    }
    return { note: undefined, problems }
  }

  fields.read('schema_version', z.literal(1), values.schema_version, 1)
  const tags = fields.list('tags', z.string(), values.tags)
  const owners = fields.list('owners', z.string(), values.owners)
  const status = fields.read<DocumentStatus>(
    'status',
    z.enum(documentStatuses),
    values.status ?? 'active',
    'active'
  )

  const declared = fields.read('links', z.record(z.string(), z.unknown()), values.links ?? {}, {})
  const links = Object.entries(declared).flatMap(([relation, targets]) => {
    if (!isRelation(relation)) {
      fields.invalid(`links.${relation}`)
      return []
    }
    return fields.list(`links.${relation}`, reference, targets).map((target) => ({
      relation,
      target
    }))
  })

  const note: Note = { ...identity.data, status, tags, owners, links, alerts: [] }
  if (note.type === 'runbook') {
    note.alerts = fields.read('alerts', z.array(text).nonempty(), values.alerts, [] as never)
  }
  if (note.type === 'interface') {
    note.interface = fields.read<string | undefined>('interface', text, values.interface, undefined)
    note.direction = fields.read<Note['direction']>(
      'direction',
      direction,
      values.direction,
      undefined
    )
    note.spec = fields.read('spec', text.optional(), values.spec, undefined)
  }
  return { note, problems }
}
