import { describe, expect, it } from 'vitest'

import { readNote } from './note'

const doc = (...lines: string[]) => `---\n${lines.join('\n')}\n---\n\n# Body\n`
const base = [
  'schema_version: 1',
  'id: overview',
  'type: service',
  'title: Overview',
  'service: pay'
]

describe('readNote', () => {
  it('reads a document with its optional fields', () => {
    const text = doc(
      ...base,
      'tags: [money]',
      'owners: ["@team"]',
      'status: draft',
      'links:',
      '  depends_on: [db]',
      '  affects: [checkout:flow]'
    )
    expect(readNote(text)).toEqual({
      note: {
        id: 'overview',
        type: 'service',
        title: 'Overview',
        service: 'pay',
        status: 'draft',
        tags: ['money'],
        owners: ['@team'],
        links: [
          { relation: 'depends_on', target: 'db' },
          { relation: 'affects', target: 'checkout:flow' }
        ],
        alerts: []
      },
      problems: []
    })
  })

  it.each([
    ['plain Markdown', '# Title\n'],
    ['a header without id', doc('title: x', 'type: service')],
    ['a header without type', doc('id: x')],
    ['a header that is a list', doc('- a')],
    ['an empty header', '---\n---\n']
  ])('ignores %s', (_name, text) => {
    expect(readNote(text)).toEqual({ note: undefined, problems: [] })
  })

  it('reports a header that is not YAML', () => {
    expect(readNote(doc('id: ['))).toEqual({
      note: undefined,
      problems: [{ code: 'invalid-yaml' }]
    })
  })

  it.each(['id', 'type', 'title', 'service'])('needs a valid %s', (field) => {
    const lines = base.map((line) => (line.startsWith(`${field}:`) ? `${field}: ""` : line))
    expect(readNote(doc(...lines))).toEqual({
      note: undefined,
      problems: [{ code: 'invalid-field', field }]
    })
  })

  it('keeps a document with bad optional values and says which', () => {
    const { note, problems } = readNote(
      doc(...base, 'status: old', 'tags: money', 'links: { depends_on: [Bad Ref, ok], likes: [x] }')
    )
    expect(note).toMatchObject({
      status: 'active',
      tags: [],
      links: [{ relation: 'depends_on', target: 'ok' }]
    })
    expect(problems.map((problem) => problem.field)).toEqual([
      'tags',
      'status',
      'links.depends_on',
      'links.likes'
    ])
  })

  it('requires the alerts of a runbook', () => {
    const lines = base.map((line) => line.replace('type: service', 'type: runbook'))
    expect(readNote(doc(...lines)).problems).toEqual([{ code: 'invalid-field', field: 'alerts' }])
    expect(readNote(doc(...lines, 'alerts: [Down]')).note?.alerts).toEqual(['Down'])
  })

  it('requires the interface and direction of an interface document', () => {
    const lines = base.map((line) => line.replace('type: service', 'type: interface'))
    expect(readNote(doc(...lines)).problems.map((problem) => problem.field)).toEqual([
      'interface',
      'direction'
    ])
    expect(
      readNote(doc(...lines, 'interface: api', 'direction: exposes', 'spec: api.yaml')).note
    ).toMatchObject({ interface: 'api', direction: 'exposes', spec: 'api.yaml' })
  })
})
