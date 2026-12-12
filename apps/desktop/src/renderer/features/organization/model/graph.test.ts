import type { OrganizationGraph } from '@twig/api-client'
import { describe, expect, it } from 'vitest'

import { shortCommit, toGraph } from './graph'

const graph: OrganizationGraph = {
  generated_at: '2026-12-05T12:00:00Z',
  repositories: [{ full_name: 'acme/payments', commit: '0123456789abcdef' }],
  services: [{ id: 'payments', present: true, criticality: 'high', repository: 'acme/payments' }],
  documents: [
    {
      id: 'payments:overview',
      service: 'payments',
      title: 'Visão',
      present: true,
      path: 'docs/a.md'
    }
  ],
  service_edges: [{ from: 'payments', to: 'checkout', relation: 'affects' }],
  document_edges: [{ from: 'payments:overview', to: 'checkout', relation: 'affects' }],
  problems: [
    { repository: 'acme/payments', path: 'docs/b.md', code: 'invalid-field', field: 'title' }
  ]
}

describe('the graph of the organization', () => {
  it('takes the shape of the local reader', () => {
    expect(toGraph(graph)).toEqual({
      services: graph.services,
      documents: graph.documents,
      serviceEdges: graph.service_edges,
      documentEdges: graph.document_edges,
      problems: graph.problems
    })
  })

  it('shortens a commit', () => {
    expect(shortCommit('0123456789abcdef')).toBe('0123456')
  })
})
