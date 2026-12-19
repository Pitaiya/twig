// The operations the window may ask for, with their arguments checked.
import { z } from 'zod'

import { channels, maxFileBytes, type Channel } from '../shared/api'
import type { Workspace } from './workspace/workspace'

const repositoryKey = z.string().regex(/^[0-9a-f]{1,64}$/)
const documentId = z.string().regex(/^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*$/)
const saveRequest = z.strictObject({
  id: documentId,
  version: z.string().regex(/^[0-9a-f]{64}$/),
  body: z.string().max(maxFileBytes)
})

export type Handlers = Record<Channel, (argument?: unknown) => Promise<unknown>>

export function createHandlers(
  workspace: Workspace,
  pickFolder: () => Promise<string | null>
): Handlers {
  return {
    [channels.getWorkspace]: async () => workspace.snapshot(),
    // The folder comes from the dialog, never from the window.
    [channels.addRepository]: async () => {
      const folder = await pickFolder()
      return folder === null ? workspace.snapshot() : workspace.add(folder)
    },
    [channels.removeRepository]: async (argument) =>
      workspace.remove(repositoryKey.parse(argument)),
    [channels.readDocument]: async (argument) => workspace.read(documentId.parse(argument)),
    [channels.saveDocument]: async (argument) => workspace.save(saveRequest.parse(argument))
  }
}
