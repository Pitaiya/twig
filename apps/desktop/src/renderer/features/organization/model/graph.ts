import type { OrganizationGraph } from '@twig/api-client'
import type { Graph } from '@twig/knowledge'

/** The graph of the server in the shape the local reader gives. */
export function toGraph(graph: OrganizationGraph): Graph {
  return {
    services: graph.services,
    documents: graph.documents,
    serviceEdges: graph.service_edges,
    documentEdges: graph.document_edges,
    problems: graph.problems
  }
}

/** The first characters of a commit, as people read it. */
export const shortCommit = (commit: string) => commit.slice(0, 7)
