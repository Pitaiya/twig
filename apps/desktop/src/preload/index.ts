import { contextBridge, ipcRenderer } from 'electron'

import { channels, type DesktopApi } from '../shared/api'

const api: DesktopApi = {
  platform: process.platform,
  getWorkspace: () => ipcRenderer.invoke(channels.getWorkspace),
  addRepository: () => ipcRenderer.invoke(channels.addRepository),
  removeRepository: (key) => ipcRenderer.invoke(channels.removeRepository, key),
  readDocument: (id) => ipcRenderer.invoke(channels.readDocument, id),
  saveDocument: (request) => ipcRenderer.invoke(channels.saveDocument, request)
}

contextBridge.exposeInMainWorld('twig', api)
