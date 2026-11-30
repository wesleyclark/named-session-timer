import ProgressRing from './ProgressRing'
import { clock } from '../format'

interface Props {
  status: 'idle' | 'running' | 'paused'
  name: string
  minutes: number
  notes: string
  names: string[]
  remainingSec: number
  progress: number
  message: string
  onName: (v: string) => void
  onMinutes: (v: number) => void
  onNotes: (v: string) => void
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
}

export default function TimerView(p: Props): React.JSX.Element {
  const idle = p.status === 'idle'
  const canStart = p.name.trim().length > 0 && p.minutes > 0
  const label = clock(idle ? p.minutes * 60 : p.remainingSec)

  return (
    <main className="view">
      <ProgressRing progress={p.progress} label={label} />

      <input
        list="session-names"
        placeholder="What are you focusing on?"
        value={p.name}
        disabled={!idle}
        onChange={(e) => p.onName(e.target.value)}
        aria-label="Session name"
      />
      <datalist id="session-names">
        {p.names.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      <label className="minutes">
        Minutes
        <input
          type="number"
          min={1}
          max={600}
          value={p.minutes}
          disabled={!idle}
          onChange={(e) => p.onMinutes(Math.min(600, Math.max(1, Number(e.target.value) || 1)))}
        />
      </label>

      <textarea
        placeholder="Notes (e.g. Chapter 4, third declension)"
        value={p.notes}
        rows={3}
        onChange={(e) => p.onNotes(e.target.value)}
        aria-label="Notes"
      />

      <div className="actions">
        {idle && (
          <button className="primary" disabled={!canStart} onClick={p.onStart}>
            Start
          </button>
        )}
        {p.status === 'running' && (
          <button className="primary" onClick={p.onPause}>
            Pause
          </button>
        )}
        {p.status === 'paused' && (
          <button className="primary" onClick={p.onResume}>
            Resume
          </button>
        )}
        {!idle && <button onClick={p.onStop}>Stop and save</button>}
      </div>

      {p.message && <p className="message">{p.message}</p>}
    </main>
  )
}
