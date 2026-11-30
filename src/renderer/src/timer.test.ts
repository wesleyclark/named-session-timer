import { describe, expect, it } from 'vitest'
import { IDLE, elapsedMs, isFinished, pause, remainingSec, resume, start, summarize } from './timer'

const T0 = 1_700_000_000_000
const sec = (n: number): number => n * 1000

describe('timer', () => {
  it('starts running with nothing elapsed', () => {
    const s = start(3600, T0)
    expect(s.status).toBe('running')
    expect(elapsedMs(s, T0)).toBe(0)
    expect(remainingSec(s, T0)).toBe(3600)
  })

  it('counts elapsed time while running', () => {
    const s = start(3600, T0)
    expect(elapsedMs(s, T0 + sec(90))).toBe(sec(90))
  })

  it('does not count paused time', () => {
    let s = start(3600, T0)
    s = pause(s, T0 + sec(10))
    s = resume(s, T0 + sec(70))
    expect(elapsedMs(s, T0 + sec(80))).toBe(sec(20))
  })

  it('stays frozen while paused', () => {
    const s = pause(start(3600, T0), T0 + sec(30))
    expect(elapsedMs(s, T0 + sec(30))).toBe(sec(30))
    expect(elapsedMs(s, T0 + sec(9999))).toBe(sec(30))
  })

  it('handles several pause cycles', () => {
    let s = start(3600, T0)
    s = pause(s, T0 + sec(5))
    s = resume(s, T0 + sec(100))
    s = pause(s, T0 + sec(110))
    s = resume(s, T0 + sec(500))
    expect(elapsedMs(s, T0 + sec(505))).toBe(sec(20))
  })

  it('ignores pause when not running and resume when not paused', () => {
    const running = start(60, T0)
    expect(resume(running, T0 + 5)).toBe(running)
    expect(pause(IDLE, T0)).toBe(IDLE)
    const paused = pause(running, T0 + 5)
    expect(pause(paused, T0 + 9)).toBe(paused)
  })

  it('caps elapsed time at the planned duration', () => {
    const s = start(60, T0)
    expect(elapsedMs(s, T0 + sec(5 * 3600))).toBe(sec(60))
    expect(isFinished(s, T0 + sec(5 * 3600))).toBe(true)
  })

  it('is not finished before the planned time', () => {
    expect(isFinished(start(60, T0), T0 + sec(59))).toBe(false)
  })

  it('rounds remaining seconds up', () => {
    expect(remainingSec(start(60, T0), T0 + 500)).toBe(60)
    expect(remainingSec(start(60, T0), T0 + 1500)).toBe(59)
  })

  it('summarizes actual time and start date', () => {
    let s = start(3600, T0)
    s = pause(s, T0 + sec(1800))
    expect(summarize(s, T0 + sec(9000))).toEqual({
      startedAt: new Date(T0).toISOString(),
      actualSec: 1800
    })
    expect(summarize(IDLE, T0)).toBeNull()
  })

  it('rejects invalid durations', () => {
    expect(() => start(0, T0)).toThrow()
    expect(() => start(-5, T0)).toThrow()
    expect(() => start(1.5, T0)).toThrow()
  })
})
