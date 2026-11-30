import { useEffect, useState } from 'react'
import type { ExportFormat, NameTotal, Session } from '../../../shared/types'
import { duration } from '../format'

interface Props {
  refreshKey: number
}

export default function HistoryView({ refreshKey }: Props): React.JSX.Element {
  const [totals, setTotals] = useState<NameTotal[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const [exportMessage, setExportMessage] = useState('')
  const reloadKey = refreshKey + version

  useEffect(() => {
    let ignore = false
    window.api.nameTotals().then((t) => {
      if (!ignore) setTotals(t)
    })
    return () => {
      ignore = true
    }
  }, [reloadKey])

  const grandTotal = totals.reduce((sum, t) => sum + t.totalSec, 0)

  async function exportAs(format: ExportFormat): Promise<void> {
    try {
      const path = await window.api.exportData(format)
      setExportMessage(path ? `Exported to ${path}` : '')
    } catch {
      setExportMessage('Export failed. Please try again.')
    }
  }

  if (totals.length === 0) {
    return (
      <main className="view">
        <p className="message">No sessions yet. Finish a timer and it will show up here.</p>
      </main>
    )
  }

  return (
    <main className="view">
      <p className="message">Total focused time: {duration(grandTotal)}</p>
      <div className="actions">
        <button onClick={() => void exportAs('csv')}>Export CSV</button>
        <button onClick={() => void exportAs('json')}>Export JSON</button>
      </div>
      {exportMessage && <p className="message">{exportMessage}</p>}
      <ul className="history">
        {totals.map((t) => (
          <li key={t.name}>
            <button
              className="history-row"
              aria-expanded={open === t.name}
              onClick={() => setOpen(open === t.name ? null : t.name)}
            >
              <span className="history-name">{t.name}</span>
              <span className="history-meta">
                {duration(t.totalSec)} · {t.count} {t.count === 1 ? 'session' : 'sessions'}
              </span>
            </button>
            {open === t.name && (
              <SessionList
                name={t.name}
                reloadKey={reloadKey}
                onDeleted={() => setVersion((v) => v + 1)}
              />
            )}
          </li>
        ))}
      </ul>
    </main>
  )
}

interface ListProps {
  name: string
  reloadKey: number
  onDeleted: () => void
}

function SessionList({ name, reloadKey, onDeleted }: ListProps): React.JSX.Element {
  const [rows, setRows] = useState<Session[]>([])

  useEffect(() => {
    let ignore = false
    window.api.listSessions(name).then((r) => {
      if (!ignore) setRows(r)
    })
    return () => {
      ignore = true
    }
  }, [name, reloadKey])

  async function remove(id: number): Promise<void> {
    if (!window.confirm('Delete this session?')) return
    await window.api.deleteSession(id)
    onDeleted()
  }

  return (
    <ul className="sessions">
      {rows.map((s) => {
        const start = new Date(s.startedAt)
        return (
          <li key={s.id}>
            <div className="session-line">
              <span>
                {start.toLocaleDateString(undefined, {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}{' '}
                · {start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </span>
              <span>
                {duration(s.actualSec)}
                {!s.completed && <em className="badge">stopped early</em>}
              </span>
            </div>
            {s.notes && <div className="session-notes">{s.notes}</div>}
            <button className="link" onClick={() => void remove(s.id)}>
              Delete
            </button>
          </li>
        )
      })}
    </ul>
  )
}
