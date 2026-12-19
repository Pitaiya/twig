import type { Criticality, GraphData, Relation, ServiceNode } from '@twig/knowledge'

/** An empty list means no restriction. */
export interface Filters {
  search: string
  criticalities: Criticality[]
  relations: Relation[]
}

export interface ViewNode {
  id: string
  kind: 'service' | 'document'
  label: string
  present: boolean
  criticality?: Criticality
  selected: boolean
  /** Not next to the selected service. */
  dimmed: boolean
}

export interface ViewEdge {
  source: string
  target: string
  /** `belongs` ties a document to the service it describes. */
  relation: Relation | 'belongs'
}

export interface View {
  nodes: ViewNode[]
  edges: ViewEdge[]
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const byId = <T extends { id: string }>(a: T, b: T) => a.id.localeCompare(b.id)

export function filterServices(graph: GraphData, filters: Filters): ServiceNode[] {
  const wanted = plain(filters.search.trim())
  const { criticalities } = filters
  return graph.services
    .filter((service) => {
      const level = service.criticality
      if (criticalities.length > 0 && !(level && criticalities.includes(level))) return false
      if (!wanted) return true
      const titles = graph.documents.filter((entry) => entry.service === service.id)
      return [service.id, ...titles.map((entry) => entry.title)].some((text) =>
        plain(text).includes(wanted)
      )
    })
    .sort(byId)
}

/**
 * What the graph shows: services and how they relate. Selecting a service adds
 * its documents and dims what is not next to it.
 */
export function visibleGraph(graph: GraphData, filters: Filters, selectedId?: string): View {
  const selected = graph.services.find((service) => service.id === selectedId)
  const services = filterServices(graph, filters)
  if (selected && !services.includes(selected)) services.push(selected)
  services.sort(byId)
  const shown = new Set(services.map((service) => service.id))
  const chosen = (relation: Relation) =>
    filters.relations.length === 0 || filters.relations.includes(relation)

  const edges = new Map<string, ViewEdge>()
  const add = (source: string, target: string, relation: ViewEdge['relation']) =>
    edges.set(`${source} ${relation} ${target}`, { source, target, relation })
  for (const edge of graph.serviceEdges) {
    if (chosen(edge.relation) && shown.has(edge.from) && shown.has(edge.to)) {
      add(edge.from, edge.to, edge.relation)
    }
  }

  const documents = graph.documents.filter((entry) => entry.service === selected?.id).sort(byId)
  const opened = new Set(documents.map((entry) => entry.id))
  for (const entry of documents) add(entry.id, entry.service, 'belongs')
  for (const edge of graph.documentEdges) {
    if (!opened.has(edge.from) || !chosen(edge.relation)) continue
    const owner = graph.documents.find((entry) => entry.id === edge.to)?.service
    const target = [edge.to, owner].find((id) => id && (opened.has(id) || shown.has(id)))
    if (target) add(edge.from, target, edge.relation)
  }

  const near = new Set([selected?.id])
  for (const { source, target } of edges.values()) {
    if (source === selected?.id || opened.has(source)) near.add(target)
    if (target === selected?.id) near.add(source)
  }

  return {
    nodes: [
      ...services.map((service): ViewNode => ({
        id: service.id,
        kind: 'service',
        label: service.id,
        present: service.present,
        criticality: service.criticality,
        selected: service === selected,
        dimmed: Boolean(selected) && !near.has(service.id)
      })),
      ...documents.map((entry): ViewNode => ({
        id: entry.id,
        kind: 'document',
        label: entry.title,
        present: entry.present,
        selected: false,
        dimmed: false
      }))
    ],
    edges: [...edges.values()]
  }
}

export interface JoinedEdge {
  source: string
  target: string
  relations: ViewEdge['relation'][]
}

/** One line for each pair, so that their labels do not sit on each other. */
export function joinEdges(edges: ViewEdge[]): JoinedEdge[] {
  const joined = new Map<string, JoinedEdge>()
  for (const { source, target, relation } of edges) {
    const pair = `${source} ${target}`
    const line = joined.get(pair) ?? { source, target, relations: [] }
    line.relations.push(relation)
    joined.set(pair, line)
  }
  return [...joined.values()]
}
