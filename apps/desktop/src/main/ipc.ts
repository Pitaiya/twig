import { join } from 'node:path'

import { app, BrowserWindow, dialog, ipcMain } from 'electron'

import type { Channel } from '../shared/api'
import { createHandlers } from './handlers'
import { createFolderStore } from './workspace/folder-store'
import { createWorkspace } from './workspace/workspace'

async function pickFolder(): Promise<string | null> {
  const window = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0]
  if (!window) return null
  const answer = await dialog.showOpenDialog(window, { properties: ['openDirectory'] })
  return answer.canceled ? null : (answer.filePaths[0] ?? null)
}

export function registerIpc(): void {
  const store = createFolderStore(join(app.getPath('userData'), 'repositories.json'))
  const handlers = createHandlers(createWorkspace(store), pickFolder)

  for (const [channel, handle] of Object.entries(handlers) as [
    Channel,
    (typeof handlers)[Channel]
  ][]) {
    ipcMain.handle(channel, (event, argument: unknown) => {
      // Only the page of the window itself, never a frame inside it.
      if (event.senderFrame !== event.sender.mainFrame) throw new Error('forbidden')
      return handle(argument)
    })
  }
}
