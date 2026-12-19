import { readManifest, type Criticality, type Manifest } from './manifest'
import { readNote, type DocumentStatus, type DocumentType, type Note, type Relation } from './note'
import type { Problem } from './values'

/** The files of one repository, however they were obtained. */
export interface RepositorySource {
  key: string
  /** The text of service.yaml, or null when there is none. */
  manifest: string | null
  documents: { path: string; text: string }[]
}

/** A node that is not `present` was referred to but never read. */
export interface ServiceNode {
  id: string
  present: boolean
  criticality?: Criticality
  kind?: string
  repository?: string
}

export interface DocumentNode {
  /** `service:document` */
  id: string
  service: string
  title: string
  present: boolean
  type?: DocumentType
  status?: DocumentStatus
  path?: string
  repository?: string
}

export interface Edge {
  from: string
  to: string
  relation: Relation
}

export interface GraphProblem extends Problem {
  repository: string
  path: string
}

export interface Graph extends GraphData {
  problems: GraphProblem[]
}

/** The nodes and relations, apart from what went wrong while reading them. */
export interface GraphData {
  services: ServiceNode[]
  documents: DocumentNode[]
  /** Between services: declared dependencies and the links of their documents. */
  serviceEdges: Edge[]
  /** The links of each document, to documents or services. */
  documentEdges: Edge[]
}

const manifestPath = 'service.yaml'

interface Opened {
  manifest: Manifest
  notes: Map<string, Note>
}

export function buildGraph(sources: RepositorySource[]): Graph {
  const services = new Map<string, ServiceNode>()
  const documents = new Map<string, DocumentNode>()
  const problems: GraphProblem[] = []
  const opened: Opened[] = []

  for (const source of sources) {
    const report = (path: string, found: Problem[]) =>
      problems.push(...found.map((problem) => ({ repository: source.key, path, ...problem })))

    if (source.manifest === null) {
      report(manifestPath, [{ code: 'no-manifest' }])
      continue
    }
    const { manifest, problems: manifestProblems } = readManifest(source.manifest)
    report(manifestPath, manifestProblems)
    if (!manifest) continue
    if (services.has(manifest.id)) {
      report(manifestPath, [{ code: 'duplicate-service' }])
      continue
    }
    services.set(manifest.id, {
      id: manifest.id,
      present: true,
      criticality: manifest.criticality,
      kind: manifest.kind,
      repository: source.key
    })

    const notes = new Map<string, Note>()
    for (const file of [...source.documents].sort((a, b) => a.path.localeCompare(b.path))) {
      const { note, problems: noteProblems } = readNote(file.text)
      report(file.path, noteProblems)
      if (!note) continue
      if (notes.has(note.id)) {
        report(file.path, [{ code: 'duplicate-document' }])
        continue
      }
      if (note.service !== manifest.id) report(file.path, [{ code: 'service-mismatch' }])
      const declared = manifest.interfaces.some((entry) => entry.name === note.interface)
      if (note.interface && !declared) report(file.path, [{ code: 'unknown-interface' }])
      notes.set(note.id, note)
      const id = `${manifest.id}:${note.id}`
      documents.set(id, {
        id,
        service: manifest.id,
        title: note.title,
        present: true,
        type: note.type,
        status: note.status,
        path: file.path,
        repository: source.key
      })
    }
    opened.push({ manifest, notes })
  }

  const serviceEdges = new Map<string, Edge>()
  const documentEdges = new Map<string, Edge>()
  const add = (edges: Map<string, Edge>, edge: Edge) =>
    edges.set(`${edge.from} ${edge.relation} ${edge.to}`, edge)
  const requireService = (id: string) => {
    if (!services.has(id)) services.set(id, { id, present: false })
  }

  /** The node a link points at, creating a faded one when it was never read. */
  const resolve = (target: string, from: Opened): { id: string; service: string } => {
    const [first = '', document] = target.split(':')
    if (document === undefined) {
      if (from.notes.has(first)) {
        return { id: `${from.manifest.id}:${first}`, service: from.manifest.id }
      }
      requireService(first)
      return { id: first, service: first }
    }
    requireService(first)
    if (!documents.has(target)) {
      documents.set(target, { id: target, service: first, title: document, present: false })
    }
    return { id: target, service: first }
  }

  for (const repository of opened) {
    const service = repository.manifest.id
    for (const dependency of repository.manifest.dependencies) {
      requireService(dependency)
      add(serviceEdges, { from: service, to: dependency, relation: 'depends_on' })
    }
    for (const note of repository.notes.values()) {
      for (const { relation, target } of note.links) {
        const to = resolve(target, repository)
        add(documentEdges, { from: `${service}:${note.id}`, to: to.id, relation })
        if (to.service !== service) add(serviceEdges, { from: service, to: to.service, relation })
      }
    }
  }

  return {
    services: [...services.values()],
    documents: [...documents.values()],
    serviceEdges: [...serviceEdges.values()],
    documentEdges: [...documentEdges.values()],
    problems
  }
}
