import { ipcMain } from 'electron'
import * as db from './db'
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
}
