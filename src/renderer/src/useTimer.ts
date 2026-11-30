import { useCallback, useEffect, useRef, useState } from 'react'
import {
  IDLE,
  elapsedMs,
  isFinished,
  pause as pauseState,
  remainingSec,
  resume as resumeState,
  start as startState,
  summarize,
  type TimerState
} from './timer'

export interface FinishInfo {
  startedAt: string
  plannedSec: number
  actualSec: number
  completed: boolean
}

export interface UseTimer {
  status: TimerState['status']
  remainingSec: number
  progress: number
  start: (plannedSec: number) => void
  pause: () => void
  resume: () => void
  stop: () => void
}

const TICK_MS = 250

export function useTimer(onFinish: (info: FinishInfo) => void): UseTimer {
  const [state, setState] = useState<TimerState>(IDLE)
  const [now, setNow] = useState(() => Date.now())
  const stateRef = useRef<TimerState>(IDLE)
  const onFinishRef = useRef(onFinish)

  useEffect(() => {
    onFinishRef.current = onFinish
  }, [onFinish])

  const commit = useCallback((next: TimerState) => {
    stateRef.current = next
    setNow(Date.now())
    setState(next)
  }, [])

  const finish = useCallback(
    (completed: boolean) => {
      const s = stateRef.current
      if (s.status === 'idle') return
      const summary = summarize(s, Date.now())
      commit(IDLE)
      if (summary && summary.actualSec > 0) {
        onFinishRef.current({
          startedAt: summary.startedAt,
          plannedSec: s.plannedMs / 1000,
          actualSec: summary.actualSec,
          completed
        })
      }
    },
    [commit]
  )

  useEffect(() => {
    if (state.status !== 'running') return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (isFinished(stateRef.current, t)) finish(true)
    }, TICK_MS)
    return () => clearInterval(id)
  }, [state.status, finish])

  const start = useCallback(
    (plannedSec: number) => {
      if (stateRef.current.status !== 'idle') return
      commit(startState(plannedSec, Date.now()))
    },
    [commit]
  )
  const pause = useCallback(() => commit(pauseState(stateRef.current, Date.now())), [commit])
  const resume = useCallback(() => commit(resumeState(stateRef.current, Date.now())), [commit])
  const stop = useCallback(() => finish(false), [finish])

  return {
    status: state.status,
    remainingSec: remainingSec(state, now),
    progress: state.status === 'idle' ? 0 : elapsedMs(state, now) / state.plannedMs,
    start,
    pause,
    resume,
    stop
  }
}
