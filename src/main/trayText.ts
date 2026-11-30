import type { TimerStatus, TrayState } from '../shared/types'

const MAX_NAME = 60

export function truncate(text: string, max: number = MAX_NAME): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

export function trayTooltip(s: TrayState): string {
  const name = truncate(s.name)
  switch (s.status) {
    case 'idle':
      return 'Named Session Timer'
    case 'running':
      return `${name} — ${s.remaining} left`
    case 'paused':
      return `${name} — ${s.remaining} left (paused)`
  }
}

export function trayStatusLine(s: TrayState): string {
  const name = truncate(s.name)
  switch (s.status) {
    case 'idle':
      return 'Idle'
    case 'running':
      return `Running: ${name}`
    case 'paused':
      return `Paused: ${name}`
  }
}

export function toggleLabel(status: TimerStatus): string {
  switch (status) {
    case 'idle':
      return 'Start session'
    case 'running':
      return 'Pause'
    case 'paused':
      return 'Resume'
  }
}

export function isTrayState(v: unknown): v is TrayState {
  if (typeof v !== 'object' || v === null) return false
  const s = v as Record<string, unknown>
  return (
    (s.status === 'idle' || s.status === 'running' || s.status === 'paused') &&
    typeof s.name === 'string' &&
    s.name.length <= 500 &&
    typeof s.remaining === 'string' &&
    s.remaining.length <= 20
  )
}
