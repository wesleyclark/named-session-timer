export type TimerState =
  | { status: 'idle' }
  | {
      status: 'running'
      startedAt: number
      plannedMs: number
      accumulatedMs: number
      resumedAt: number
    }
  | { status: 'paused'; startedAt: number; plannedMs: number; accumulatedMs: number }

export const IDLE: TimerState = { status: 'idle' }

export function start(plannedSec: number, now: number): TimerState {
  if (!Number.isInteger(plannedSec) || plannedSec <= 0) {
    throw new Error('plannedSec must be a positive integer')
  }
  return {
    status: 'running',
    startedAt: now,
    plannedMs: plannedSec * 1000,
    accumulatedMs: 0,
    resumedAt: now
  }
}

export function elapsedMs(s: TimerState, now: number): number {
  switch (s.status) {
    case 'idle':
      return 0
    case 'paused':
      return Math.min(s.accumulatedMs, s.plannedMs)
    case 'running':
      return Math.min(s.accumulatedMs + Math.max(0, now - s.resumedAt), s.plannedMs)
  }
}

export function pause(s: TimerState, now: number): TimerState {
  if (s.status !== 'running') return s
  return {
    status: 'paused',
    startedAt: s.startedAt,
    plannedMs: s.plannedMs,
    accumulatedMs: elapsedMs(s, now)
  }
}

export function resume(s: TimerState, now: number): TimerState {
  if (s.status !== 'paused') return s
  return {
    status: 'running',
    startedAt: s.startedAt,
    plannedMs: s.plannedMs,
    accumulatedMs: s.accumulatedMs,
    resumedAt: now
  }
}

export function remainingSec(s: TimerState, now: number): number {
  if (s.status === 'idle') return 0
  return Math.ceil((s.plannedMs - elapsedMs(s, now)) / 1000)
}

export function isFinished(s: TimerState, now: number): boolean {
  return s.status !== 'idle' && elapsedMs(s, now) >= s.plannedMs
}

export interface Summary {
  startedAt: string
  actualSec: number
}

export function summarize(s: TimerState, now: number): Summary | null {
  if (s.status === 'idle') return null
  return {
    startedAt: new Date(s.startedAt).toISOString(),
    actualSec: Math.round(elapsedMs(s, now) / 1000)
  }
}
