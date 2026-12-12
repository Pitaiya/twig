import { app, BrowserWindow, session } from 'electron'

import { registerIpc } from './ipc'
import { createWindow } from './window'

void app.whenReady().then(() => {
  app.setAppUserModelId('dev.pitaiya.twig')
  // The app asks for no camera, microphone, location or notification.
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, decide) =>
    decide(false)
  )

  registerIpc()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
