import { app, BrowserWindow, dialog, ipcMain, type IpcMainInvokeEvent } from 'electron'
import { writeFile } from 'fs/promises'
import * as db from './db'
import { exportFileName, toCsv, toJson } from './export'
import { appLocation } from './location'
import { isAppUrl } from './security'
import type { NewSession } from '../shared/types'

function isNewSession(v: unknown): v is NewSession {
  if (typeof v !== 'object' || v === null) return false
  const s = v as Record<string, unknown>
  return (
    typeof s.name === 'string' &&
    s.name.trim().length > 0 &&
    typeof s.notes === 'string' &&
    typeof s.startedAt === 'string' &&
    typeof s.endedAt === 'string' &&
    Number.isInteger(s.plannedSec) &&
    Number.isInteger(s.actualSec) &&
    (s.actualSec as number) >= 0 &&
    typeof s.completed === 'boolean'
  )
}

function handle(
  channel: string,
  listener: (event: IpcMainInvokeEvent, ...args: unknown[]) => unknown
): void {
  ipcMain.handle(channel, (event, ...args) => {
    const frame = event.senderFrame
    const trusted =
      frame !== null && frame === event.sender.mainFrame && isAppUrl(frame.url, appLocation)
    if (!trusted) throw new Error(`Rejected IPC call from untrusted sender: ${channel}`)
    return listener(event, ...args)
  })
}

export function registerIpc(): void {
  handle('app:version', () => app.getVersion())
  handle('session:save', (_e, s: unknown) => {
    if (!isNewSession(s)) throw new Error('Invalid session payload')
    return db.insertSession({ ...s, name: s.name.trim() })
  })
  handle('session:list', (_e, name?: unknown) =>
    db.listSessions(typeof name === 'string' ? name : undefined)
  )
  handle('session:totals', () => db.nameTotals())
  handle('session:delete', (_e, id: unknown) => {
    if (!Number.isInteger(id)) throw new Error('Invalid id')
    db.deleteSession(id as number)
  })

  handle('export:save', async (e, format: unknown) => {
    if (format !== 'csv' && format !== 'json') throw new Error('Invalid export format')
    const win = BrowserWindow.fromWebContents(e.sender)
    const options = {
      defaultPath: exportFileName(format, new Date()),
      filters: [{ name: format.toUpperCase(), extensions: [format] }]
    }
    const result = win
      ? await dialog.showSaveDialog(win, options)
      : await dialog.showSaveDialog(options)
    if (result.canceled || !result.filePath) return null
    const rows = db.listSessions()
    await writeFile(result.filePath, format === 'csv' ? toCsv(rows) : toJson(rows), 'utf8')
    return result.filePath
  })
}
