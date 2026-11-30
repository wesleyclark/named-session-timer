import type { ExportFormat, Session } from '../shared/types'

const CSV_COLUMNS = [
  'id',
  'name',
  'notes',
  'startedAt',
  'endedAt',
  'plannedSec',
  'actualSec',
  'actualHms',
  'completed'
] as const

const FORMULA_PREFIX = /^[=+\-@\t\r]/

export function toHms(totalSec: number): string {
  const t = Math.max(0, Math.floor(totalSec))
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`
}

export function csvCell(value: string | number | boolean, guardFormula = false): string {
  let text = String(value)
  if (guardFormula && FORMULA_PREFIX.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function chronological(rows: Session[]): Session[] {
  return [...rows].sort((a, b) => a.startedAt.localeCompare(b.startedAt))
}

export function toCsv(rows: Session[]): string {
  const lines = chronological(rows).map((r) =>
    [
      csvCell(r.id),
      csvCell(r.name, true),
      csvCell(r.notes, true),
      csvCell(r.startedAt),
      csvCell(r.endedAt),
      csvCell(r.plannedSec),
      csvCell(r.actualSec),
      csvCell(toHms(r.actualSec)),
      csvCell(r.completed)
    ].join(',')
  )
  return '\uFEFF' + [CSV_COLUMNS.join(','), ...lines].join('\r\n') + '\r\n'
}

export function toJson(rows: Session[], exportedAt: Date = new Date()): string {
  const sessions = chronological(rows)
  return (
    JSON.stringify(
      { version: 1, exportedAt: exportedAt.toISOString(), count: sessions.length, sessions },
      null,
      2
    ) + '\n'
  )
}

const p2 = (n: number): string => String(n).padStart(2, '0')

export function exportFileName(format: ExportFormat | 'json', now: Date): string {
  const date = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}`
  const time = `${p2(now.getHours())}${p2(now.getMinutes())}${p2(now.getSeconds())}`
  return `named-session-timer-sessions-${date}-${time}.${format}`
}
