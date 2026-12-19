import type { Graph, GraphProblem } from '@twig/knowledge'

export interface Repository {
  /** Chosen by the main process; the window never names a folder itself. */
  key: string
  name: string
  folder: string
}

/** Something about the files themselves, found while reading a repository. */
export type ReadFailure =
  'unreadable' | 'outside-repository' | 'too-large' | 'not-utf8' | 'too-many'

export type RepositoryProblem =
  GraphProblem | { repository: string; path: string; code: ReadFailure; field?: undefined }

export interface Snapshot {
  repositories: Repository[]
  graph: Omit<Graph, 'problems'> & { problems: RepositoryProblem[] }
}

export interface DocumentContent {
  /** `service:document` */
  id: string
  path: string
  /** The frontmatter, exactly as written. */
  header: string
  body: string
  /** Identifies the bytes on disk this content came from. */
  version: string
}

export interface SaveRequest {
  id: string
  /** The version the edit started from. */
  version: string
  /** The text below the frontmatter. The header is never taken from here. */
  body: string
}

export type SaveFailure = 'missing' | 'unwritable' | 'too-large'

export type SaveResult =
  | { status: 'saved'; document: DocumentContent }
  /** The file changed since it was opened. Nothing was written. */
  | { status: 'conflict'; document: DocumentContent }
  /** A block that belongs to Pitaiya differs from the one on disk. */
  | { status: 'managed-changed' }
  | { status: 'failed'; reason: SaveFailure }

/** The largest document the app reads, and so the largest it writes. */
export const maxFileBytes = 1024 * 1024

/** What the renderer may ask of the main process. Nothing else crosses. */
export interface DesktopApi {
  platform: string
  getWorkspace(): Promise<Snapshot>
  /** Asks the person for a folder. */
  addRepository(): Promise<Snapshot>
  removeRepository(key: string): Promise<Snapshot>
  readDocument(id: string): Promise<DocumentContent>
  saveDocument(request: SaveRequest): Promise<SaveResult>
}

export const channels = {
  getWorkspace: 'workspace:get',
  addRepository: 'workspace:add',
  removeRepository: 'workspace:remove',
  readDocument: 'documents:read',
  saveDocument: 'documents:save'
} as const

export type Channel = (typeof channels)[keyof typeof channels]
