import { describe, expect, it } from 'vitest'

import { readManifest } from './manifest'

const full = `
schema_version: 1
id: payments
kind: service
stack: [go]
interfaces:
  - name: http-api
    protocol: http
dependencies: [db, ledger]
criticality: high
context:
  docs_dir: documentation/context
scanners: {}
extra: kept
`

describe('readManifest', () => {
  it('reads every field', () => {
    expect(readManifest(full)).toEqual({
      manifest: {
        id: 'payments',
        kind: 'service',
        stack: ['go'],
        interfaces: [{ name: 'http-api', protocol: 'http' }],
        dependencies: ['db', 'ledger'],
        criticality: 'high',
        docsDir: 'documentation/context'
      },
      problems: []
    })
  })

  it('fills in what is optional', () => {
    const { manifest, problems } = readManifest('schema_version: 1\nid: a\nkind: app\nstack: []\n')
    expect(manifest).toMatchObject({
      dependencies: [],
      interfaces: [],
      criticality: 'medium',
      docsDir: 'docs'
    })
    expect(problems).toEqual([])
  })

  it('keeps a service with bad optional values and says which', () => {
    const { manifest, problems } = readManifest(
      [
        'schema_version: 1',
        'id: a',
        'kind: robot',
        'stack: go',
        'dependencies: [ok, Not-Ok, ok]',
        'criticality: huge',
        'interfaces: [{ name: x }]',
        'context: { docs_dir: ../outside }'
      ].join('\n')
    )
    expect(manifest).toMatchObject({
      id: 'a',
      dependencies: ['ok'],
      criticality: 'medium',
      docsDir: 'docs',
      interfaces: [],
      stack: []
    })
    expect(problems.map((problem) => problem.field)).toEqual([
      'kind',
      'stack',
      'interfaces',
      'dependencies',
      'criticality',
      'context.docs_dir'
    ])
    expect(new Set(problems.map((problem) => problem.code))).toEqual(new Set(['invalid-field']))
  })

  it.each([
    ['..', false],
    ['/etc', false],
    ['C:/x', false],
    ['a\\b', false],
    ['.', false],
    ['a/../b', false],
    ['docs/', false],
    ['a/b', true]
  ])('accepts docs_dir %s only inside the repository', (dir, accepted) => {
    const { manifest } = readManifest(`id: a\ncontext:\n  docs_dir: '${dir}'\n`)
    expect(manifest?.docsDir).toBe(accepted ? dir : 'docs')
  })

  it('warns about a newer schema', () => {
    const { problems } = readManifest('schema_version: 2\nid: a\nkind: app\nstack: []\n')
    expect(problems).toEqual([{ code: 'invalid-field', field: 'schema_version' }])
  })

  it.each([
    ['broken YAML', 'id: [', { code: 'invalid-yaml' }],
    ['a list', '- a', { code: 'invalid-yaml' }],
    ['no id', 'kind: app', { code: 'invalid-field', field: 'id' }],
    ['a bad id', 'id: My Service', { code: 'invalid-field', field: 'id' }]
  ])('gives no service for %s', (_name, text, problem) => {
    expect(readManifest(text)).toEqual({ manifest: undefined, problems: [problem] })
  })
})
