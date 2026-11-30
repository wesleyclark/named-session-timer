import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import type { NewSession, Session, NameTotal } from '../shared/types'

interface Row {
  id: number
  name: string
  notes: string
  started_at: string
  ended_at: string
  planned_sec: number
  actual_sec: number
  completed: number
}

let db: Database.Database | null = null

function conn(): Database.Database {
  if (!db) throw new Error('Database not initialised. Call initDb() first.')
  return db
}

export function initDb(): void {
  if (db) return
  db = new Database(join(app.getPath('userData'), 'named-session-timer-sessions.db'))
  db.pragma('journal_mode = WAL')
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      started_at TEXT NOT NULL,
      ended_at TEXT NOT NULL,
      planned_sec INTEGER NOT NULL,
      actual_sec INTEGER NOT NULL,
      completed INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_name ON sessions(name);
    CREATE INDEX IF NOT EXISTS idx_sessions_started ON sessions(started_at);
  `)
}

export function closeDb(): void {
  db?.close()
  db = null
}

const toSession = (r: Row): Session => ({
  id: r.id,
  name: r.name,
  notes: r.notes,
  startedAt: r.started_at,
  endedAt: r.ended_at,
  plannedSec: r.planned_sec,
  actualSec: r.actual_sec,
  completed: r.completed === 1
})

export function insertSession(s: NewSession): Session {
  const info = conn()
    .prepare(
      `INSERT INTO sessions
       (name, notes, started_at, ended_at, planned_sec, actual_sec, completed)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(s.name, s.notes, s.startedAt, s.endedAt, s.plannedSec, s.actualSec, s.completed ? 1 : 0)
  return { id: Number(info.lastInsertRowid), ...s }
}

export function listSessions(name?: string): Session[] {
  const rows = name
    ? conn().prepare('SELECT * FROM sessions WHERE name = ? ORDER BY started_at DESC').all(name)
    : conn().prepare('SELECT * FROM sessions ORDER BY started_at DESC').all()
  return (rows as Row[]).map(toSession)
}

export function nameTotals(): NameTotal[] {
  return conn()
    .prepare(
      `SELECT name, SUM(actual_sec) AS totalSec, COUNT(*) AS count, MAX(started_at) AS lastAt
       FROM sessions GROUP BY name ORDER BY lastAt DESC`
    )
    .all() as NameTotal[]
}

export function deleteSession(id: number): void {
  conn().prepare('DELETE FROM sessions WHERE id = ?').run(id)
}
