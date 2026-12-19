import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

import { z } from 'zod'

const saved = z.object({ version: z.literal(1), folders: z.array(z.string()) })

export interface FolderStore {
  load(): Promise<string[]>
  save(folders: string[]): Promise<void>
}

/** The list of opened repositories, kept in one small file of the app. */
export function createFolderStore(file: string): FolderStore {
  return {
    async load() {
      try {
        return saved.parse(JSON.parse(await readFile(file, 'utf8'))).folders
      } catch {
        return []
      }
    },
    async save(folders) {
      await mkdir(dirname(file), { recursive: true })
      await writeFile(`${file}.new`, JSON.stringify({ version: 1, folders }, null, 2))
      await rename(`${file}.new`, file)
    }
  }
}
