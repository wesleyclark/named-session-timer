export interface Session {
  id: number
  name: string
  notes: string
  startedAt: string // ISO 8601
  endedAt: string // ISO 8601
  plannedSec: number
  actualSec: number // excludes paused time
  completed: boolean
}

export type NewSession = Omit<Session, 'id'>

export interface NameTotal {
  name: string
  totalSec: number
  count: number
  lastAt: string
}

export interface Api {
  saveSession(s: NewSession): Promise<Session>
  listSessions(name?: string): Promise<Session[]>
  nameTotals(): Promise<NameTotal[]>
  deleteSession(id: number): Promise<void>
  exportData(format: ExportFormat): Promise<string | null>
  setTrayState(state: TrayState): void
  onTrayCommand(cb: (cmd: TrayCommand) => void): () => void
  getVersion: () => Promise<string>
}

export type ExportFormat = 'csv' | 'json'

export type TimerStatus = 'idle' | 'running' | 'paused'

export interface TrayState {
  status: TimerStatus
  name: string
  remaining: string
}

export type TrayCommand = 'toggle' | 'stop'
