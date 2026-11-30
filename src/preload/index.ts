import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import type { Api, TrayCommand } from '../shared/types'

const api: Api = {
  getVersion: () => ipcRenderer.invoke('app:version'),
  saveSession: (s) => ipcRenderer.invoke('session:save', s),
  listSessions: (name) => ipcRenderer.invoke('session:list', name),
  nameTotals: () => ipcRenderer.invoke('session:totals'),
  deleteSession: (id) => ipcRenderer.invoke('session:delete', id),
  exportData: (format) => ipcRenderer.invoke('export:save', format),
  setTrayState: (state) => ipcRenderer.send('tray:state', state),
  onTrayCommand: (cb) => {
    const handler = (_e: IpcRendererEvent, cmd: TrayCommand): void => cb(cmd)
    ipcRenderer.on('tray:command', handler)
    return () => {
      ipcRenderer.removeListener('tray:command', handler)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
