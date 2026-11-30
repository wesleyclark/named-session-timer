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
