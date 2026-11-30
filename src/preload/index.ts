import { contextBridge, ipcRenderer } from 'electron'
import type { Api } from '../shared/types'

const api: Api = {
  saveSession: (s) => ipcRenderer.invoke('session:save', s),
  listSessions: (name) => ipcRenderer.invoke('session:list', name),
  nameTotals: () => ipcRenderer.invoke('session:totals'),
  deleteSession: (id) => ipcRenderer.invoke('session:delete', id)
}

contextBridge.exposeInMainWorld('api', api)
