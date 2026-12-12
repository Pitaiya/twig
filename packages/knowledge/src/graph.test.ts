import { describe, expect, it } from 'vitest'

import { buildGraph, type RepositorySource } from './graph'

const manifest = (id: string, extra = '') =>
  `schema_version: 1\nid: ${id}\nkind: service\nstack: []\n${extra}`

const doc = (id: string, service: string, extra = '', type = 'service') =>
  `---\nschema_version: 1\nid: ${id}\ntype: ${type}\ntitle: ${id} title\nservice: ${service}\n${extra}---\n`

const pay: RepositorySource = {
  key: 'r1',
  manifest: manifest('pay', 'dependencies: [db]\ncriticality: critical\n'),
  documents: [
    { path: 'docs/overview.md', text: doc('overview', 'pay', 'links:\n  affects: [shop]\n') },
    {
      path: 'docs/refunds.md',
      text: doc(
        'refunds',
        'pay',
        'links:\n  documents: [overview, shop:cart]\n  depends_on: [ledger:books]\n'
      )
    },
    { path: 'docs/plain.md', text: '# Not ours\n' }
  ]
}

const shop: RepositorySource = {
  key: 'r2',
  manifest: manifest('shop', 'dependencies: [pay]\n'),
  documents: [{ path: 'docs/cart.md', text: doc('cart', 'shop') }]
}

describe('buildGraph', () => {
  const graph = buildGraph([pay, shop])
  const service = (id: string) => graph.services.find((node) => node.id === id)
  const edges = (list: { from: string; to: string; relation: string }[]) =>
    list.map((edge) => `${edge.from} ${edge.relation} ${edge.to}`).sort()

  it('has a node for each opened service and a faded one for each missing', () => {
    expect(service('pay')).toMatchObject({
      present: true,
      criticality: 'critical',
      repository: 'r1'
    })
    expect(service('shop')).toMatchObject({ present: true, criticality: 'medium' })
    expect(service('db')).toMatchObject({ present: false })
    expect(service('ledger')).toMatchObject({ present: false })
    expect(graph.services).toHaveLength(4)
  })

  it('relates services by their dependencies and the links of their documents', () => {
    expect(edges(graph.serviceEdges)).toEqual([
      'pay affects shop',
      'pay depends_on db',
      'pay depends_on ledger',
      'pay documents shop',
      'shop depends_on pay'
    ])
  })

  it('lists the documents, with the missing ones faded', () => {
    expect(graph.documents.map((node) => `${node.id} ${node.present}`).sort()).toEqual([
      'ledger:books false',
      'pay:overview true',
      'pay:refunds true',
      'shop:cart true'
    ])
    expect(graph.documents.find((node) => node.id === 'pay:overview')).toMatchObject({
      service: 'pay',
      title: 'overview title',
      path: 'docs/overview.md',
      repository: 'r1'
    })
  })

  it('resolves a link without prefix to a document of the repository before a service', () => {
    expect(edges(graph.documentEdges)).toEqual([
      'pay:overview affects shop',
      'pay:refunds depends_on ledger:books',
      'pay:refunds documents pay:overview',
      'pay:refunds documents shop:cart'
    ])
    expect(graph.problems).toEqual([])
  })

  it('reports what it could not use', () => {
    const { services, documents, problems } = buildGraph([
      pay,
      { key: 'copy', manifest: manifest('pay'), documents: [] },
      { key: 'bare', manifest: null, documents: [] },
      { key: 'broken', manifest: 'id: [', documents: [] },
      {
        key: 'r3',
        manifest: manifest('x'),
        documents: [
          { path: 'docs/a.md', text: doc('a', 'x') },
          { path: 'docs/b.md', text: doc('a', 'x') },
          { path: 'docs/c.md', text: doc('c', 'other') },
          {
            path: 'docs/d.md',
            text: doc('d', 'x', 'interface: nope\ndirection: exposes\n', 'interface')
          }
        ]
      }
    ])
    expect(services.filter((node) => node.present).map((node) => node.id)).toEqual(['pay', 'x'])
    expect(documents.filter((node) => node.service === 'x').map((node) => node.path)).toEqual([
      'docs/a.md',
      'docs/c.md',
      'docs/d.md'
    ])
    expect(problems).toEqual([
      { repository: 'copy', path: 'service.yaml', code: 'duplicate-service' },
      { repository: 'bare', path: 'service.yaml', code: 'no-manifest' },
      { repository: 'broken', path: 'service.yaml', code: 'invalid-yaml' },
      { repository: 'r3', path: 'docs/b.md', code: 'duplicate-document' },
      { repository: 'r3', path: 'docs/c.md', code: 'service-mismatch' },
      { repository: 'r3', path: 'docs/d.md', code: 'unknown-interface' }
    ])
  })
})
