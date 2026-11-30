import { BrowserWindow, dialog, ipcMain } from 'electron'
import { writeFile } from 'fs/promises'
import * as db from './db'
import { exportFileName, toCsv, toJson } from './export'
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

export function registerIpc(): void {
  ipcMain.handle('session:save', (_e, s: unknown) => {
    if (!isNewSession(s)) throw new Error('Invalid session payload')
    return db.insertSession({ ...s, name: s.name.trim() })
  })
  ipcMain.handle('session:list', (_e, name?: unknown) =>
    db.listSessions(typeof name === 'string' ? name : undefined)
  )
  ipcMain.handle('session:totals', () => db.nameTotals())
  ipcMain.handle('session:delete', (_e, id: unknown) => {
    if (!Number.isInteger(id)) throw new Error('Invalid id')
    db.deleteSession(id as number)
  })

  ipcMain.handle('export:save', async (e, format: unknown) => {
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
