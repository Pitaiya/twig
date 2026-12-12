import { createHash } from 'node:crypto'
import { basename, join, resolve } from 'node:path'

import {
  buildGraph,
  lineEnding,
  sameManagedBlocks,
  splitFrontmatter,
  type RepositorySource
} from '@twig/knowledge'

import {
  maxFileBytes,
  type DocumentContent,
  type Repository,
  type RepositoryProblem,
  type SaveRequest,
  type SaveResult,
  type Snapshot
} from '../../shared/api'
import { readInside, replaceFile } from './files'
import type { FolderStore } from './folder-store'
import { scanRepository } from './scan'

const hash = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')

// Windows paths differ only in case when they are the same folder.
const identity = (folder: string) => (process.platform === 'win32' ? folder.toLowerCase() : folder)

const describe = (folder: string): Repository => ({
  key: hash(identity(folder)).slice(0, 12),
  name: basename(folder),
  folder
})

const content = (id: string, path: string, text: string, bytes: Buffer): DocumentContent => ({
  id,
  path,
  ...splitFrontmatter(text),
  version: hash(bytes)
})

/** The file to write: the header as it is on disk, then the new body. */
function compose(header: string, body: string): string {
  const ended = header === '' || header.endsWith('\n') || body === ''
  return ended ? header + body : header + lineEnding(header) + body
}

export interface Workspace {
  snapshot(): Promise<Snapshot>
  add(folder: string): Promise<Snapshot>
  remove(key: string): Promise<Snapshot>
  read(id: string): Promise<DocumentContent>
  save(request: SaveRequest): Promise<SaveResult>
}

/**
 * The repositories the person opened. Files are read again on every question,
 * so the answer always reflects the disk.
 */
export function createWorkspace(store: FolderStore): Workspace {
  const snapshot = async (): Promise<Snapshot> => {
    const repositories = (await store.load()).map(describe)
    const scans = await Promise.all(repositories.map((entry) => scanRepository(entry.folder)))
    const sources: RepositorySource[] = []
    const problems: RepositoryProblem[] = []
    scans.forEach((scan, index) => {
      const { key } = repositories[index] as Repository
      problems.push(...scan.failures.map((failure) => ({ repository: key, ...failure })))
      if (scan.source) sources.push({ key, ...scan.source })
    })
    const graph = buildGraph(sources)
    return { repositories, graph: { ...graph, problems: [...problems, ...graph.problems] } }
  }

  // Whatever writes runs one after another.
  let queue: Promise<unknown> = Promise.resolve()
  const inTurn = <T>(task: () => Promise<T>): Promise<T> => {
    const done = queue.then(task)
    queue = done.catch(() => undefined)
    return done
  }
  const change = (next: (folders: string[]) => string[]) =>
    inTurn(async () => store.save(next(await store.load()))).then(snapshot)

  /** A document the graph lists, as it is on disk now. */
  const find = async (id: string) => {
    const { repositories, graph } = await snapshot()
    const node = graph.documents.find((entry) => entry.id === id)
    const repository = repositories.find((entry) => entry.key === node?.repository)
    if (!node?.path || !repository) return null
    const file = await readInside(repository.folder, join(repository.folder, node.path))
    return { path: node.path, file }
  }

  const write = async ({ id, version, body }: SaveRequest): Promise<SaveResult> => {
    const found = await find(id)
    if (!found || !('text' in found.file)) return { status: 'failed', reason: 'missing' }
    const { path, file } = found
    const current = content(id, path, file.text, file.bytes)
    if (current.version !== version) return { status: 'conflict', document: current }
    const text = compose(current.header, body)
    const bytes = Buffer.from(text)
    // Before anything parses it.
    if (bytes.length > maxFileBytes) return { status: 'failed', reason: 'too-large' }
    if (!sameManagedBlocks(current.body, body)) return { status: 'managed-changed' }
    try {
      await replaceFile(file.path, bytes)
    } catch {
      return { status: 'failed', reason: 'unwritable' }
    }
    return { status: 'saved', document: content(id, path, text, bytes) }
  }

  return {
    snapshot,

    add: (folder) => {
      const added = resolve(folder)
      return change((folders) =>
        folders.some((known) => identity(known) === identity(added)) ? folders : [...folders, added]
      )
    },

    remove: (key) => change((folders) => folders.filter((folder) => describe(folder).key !== key)),

    async read(id) {
      const found = await find(id)
      if (!found) throw new Error('unknown-document')
      if (!('text' in found.file)) throw new Error('unreadable-document')
      return content(id, found.path, found.file.text, found.file.bytes)
    },

    save: (request) => inTurn(() => write(request))
  }
}
