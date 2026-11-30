import { describe, expect, it } from 'vitest'
import { clock, duration } from './format'

describe('format', () => {
  it('formats clock values', () => {
    expect(clock(0)).toBe('00:00')
    expect(clock(59)).toBe('00:59')
    expect(clock(60)).toBe('01:00')
    expect(clock(3600)).toBe('1:00:00')
    expect(clock(3661)).toBe('1:01:01')
    expect(clock(-5)).toBe('00:00')
  })

  it('formats durations', () => {
    expect(duration(45)).toBe('45s')
    expect(duration(1800)).toBe('30m')
    expect(duration(5400)).toBe('1h 30m')
  })
})
