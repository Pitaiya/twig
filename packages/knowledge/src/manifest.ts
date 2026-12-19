// Reads service.yaml as the sdk-writer defines it. The schemas will move to the
// contracts repository; until then they are mirrored here.
import { z } from 'zod'

import { fieldReader, identifier, readYaml, text, type Problem } from './values'

export const criticalities = ['low', 'medium', 'high', 'critical'] as const
export type Criticality = (typeof criticalities)[number]

export interface Manifest {
  id: string
  kind: string
  stack: string[]
  interfaces: { name: string; protocol: string }[]
  dependencies: string[]
  criticality: Criticality
  docsDir: string
}

const defaultDocsDir = 'docs'

const kind = z.enum(['service', 'worker', 'app', 'contracts'])
const declaredInterface = z.object({ name: text, protocol: text })

/** A folder inside the repository, written with forward slashes. */
const folder = z
  .string()
  .refine(
    (path) =>
      !/[\\:]/.test(path) && path.split('/').every((part) => !['', '.', '..'].includes(part))
  )

export function readManifest(source: string): { manifest?: Manifest; problems: Problem[] } {
  const { values } = readYaml(source)
  if (!values) return { manifest: undefined, problems: [{ code: 'invalid-yaml' }] }

  const problems: Problem[] = []
  const fields = fieldReader(problems)
  const id = identifier.safeParse(values.id)
  if (!id.success)
    return { manifest: undefined, problems: [{ code: 'invalid-field', field: 'id' }] }

  fields.read('schema_version', z.literal(1), values.schema_version, 1)
  const readKind = fields.read<string>('kind', kind, values.kind, String(values.kind ?? ''))
  const stack = fields.read('stack', z.array(z.string()), values.stack, [])
  const interfaces = fields.list('interfaces', declaredInterface, values.interfaces)
  const listed = fields.list('dependencies', identifier, values.dependencies)
  const dependencies = [...new Set(listed)]
  const criticality = fields.read<Criticality>(
    'criticality',
    z.enum(criticalities),
    values.criticality ?? 'medium',
    'medium'
  )
  const context = z.object({ docs_dir: z.unknown() }).safeParse(values.context)
  const docsDir = fields.read(
    'context.docs_dir',
    folder,
    context.data?.docs_dir ?? defaultDocsDir,
    defaultDocsDir
  )

  return {
    manifest: {
      id: id.data,
      kind: readKind,
      stack,
      interfaces,
      dependencies,
      criticality,
      docsDir
    },
    problems
  }
}
