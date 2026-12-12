// Every read of a repository goes through here: nothing outside the folder the
// person chose is opened, whatever links the repository contains.
import { randomUUID } from 'node:crypto'
import { constants } from 'node:fs'
import { access, chmod, readFile, realpath, rename, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, relative, sep } from 'node:path'

import { maxFileBytes, type ReadFailure } from '../../shared/api'

export function isInside(root: string, target: string): boolean {
  const path = relative(root, target)
  return path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path)
}

export const isMissing = (error: unknown) => (error as NodeJS.ErrnoException).code === 'ENOENT'

export type FileRead =
  { text: string; bytes: Buffer; path: string } | { failure: ReadFailure } | { missing: true }

// A byte order mark is part of the file, and bad bytes must not be replaced.
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })

/** Reads a text file that must really live inside `root`. */
export async function readInside(root: string, file: string): Promise<FileRead> {
  try {
    const path = await realpath(file)
    if (!isInside(await realpath(root), path)) return { failure: 'outside-repository' }
    if ((await stat(path)).size > maxFileBytes) return { failure: 'too-large' }
    const bytes = await readFile(path)
    try {
      return { text: utf8.decode(bytes), bytes, path }
    } catch {
      return { failure: 'not-utf8' }
    }
  } catch (error) {
    return isMissing(error) ? { missing: true } : { failure: 'unreadable' }
  }
}

/**
 * Replaces the content of a file that exists, all at once: a crash leaves
 * either the old text or the new one. `path` comes from `readInside`.
 */
export async function replaceFile(path: string, bytes: Buffer): Promise<void> {
  // Renaming over a read-only file would succeed on some systems.
  await access(path, constants.W_OK)
  const { mode } = await stat(path)
  const draft = join(dirname(path), `.${basename(path)}.${randomUUID()}.tmp`)
  try {
    await writeFile(draft, bytes, { flag: 'wx' })
    await chmod(draft, mode)
    await rename(draft, path)
  } catch (error) {
    await rm(draft, { force: true })
    throw error
  }
}
