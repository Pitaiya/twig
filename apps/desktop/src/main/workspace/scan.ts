import { readdir, realpath, stat } from 'node:fs/promises'
import { join } from 'node:path'

import { readManifest, type RepositorySource } from '@twig/knowledge'

import type { ReadFailure } from '../../shared/api'
import { isInside, isMissing, readInside } from './files'

const maxDocuments = 2000
const maxDepth = 12

export interface Failure {
  path: string
  code: ReadFailure
}

export interface Scan {
  /** Undefined when the folder itself cannot be read. */
  source?: Omit<RepositorySource, 'key'>
  failures: Failure[]
}

/** Markdown files under a folder, as paths relative to the repository. */
async function markdownFiles(folder: string, path: string, depth: number): Promise<string[]> {
  if (depth > maxDepth) return []
  const entries = await readdir(join(folder, path), { withFileTypes: true })
  entries.sort((a, b) => a.name.localeCompare(b.name))
  const found: string[] = []
  for (const entry of entries) {
    // Links are never followed: they are how a repository would reach outside.
    if (entry.isSymbolicLink() || entry.name.startsWith('.') || entry.name === 'node_modules') {
      continue
    }
    const child = `${path}/${entry.name}`
    if (entry.isDirectory()) found.push(...(await markdownFiles(folder, child, depth + 1)))
    else if (entry.isFile() && entry.name.endsWith('.md')) found.push(child)
    if (found.length > maxDocuments) break
  }
  return found
}

async function documentPaths(folder: string, docsDir: string, failures: Failure[]) {
  try {
    if (!isInside(await realpath(folder), await realpath(join(folder, docsDir)))) {
      failures.push({ path: docsDir, code: 'outside-repository' })
      return []
    }
    const found = await markdownFiles(folder, docsDir, 0)
    if (found.length > maxDocuments) failures.push({ path: docsDir, code: 'too-many' })
    return found.slice(0, maxDocuments)
  } catch (error) {
    if (!isMissing(error)) failures.push({ path: docsDir, code: 'unreadable' })
    return []
  }
}

/** Reads service.yaml and the Markdown of the documents folder it names. */
export async function scanRepository(folder: string): Promise<Scan> {
  const failures: Failure[] = []
  const found = await stat(folder).catch(() => undefined)
  if (!found?.isDirectory()) return { failures: [{ path: '', code: 'unreadable' }] }

  const manifest = await readInside(folder, join(folder, 'service.yaml'))
  if ('failure' in manifest) failures.push({ path: 'service.yaml', code: manifest.failure })
  if (!('text' in manifest)) return { source: { manifest: null, documents: [] }, failures }

  const docsDir = readManifest(manifest.text).manifest?.docsDir
  const documents: RepositorySource['documents'] = []
  for (const path of docsDir ? await documentPaths(folder, docsDir, failures) : []) {
    const file = await readInside(folder, join(folder, path))
    if ('failure' in file) failures.push({ path, code: file.failure })
    if ('text' in file) documents.push({ path, text: file.text })
  }
  return { source: { manifest: manifest.text, documents }, failures }
}
