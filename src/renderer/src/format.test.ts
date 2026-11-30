import { describe, expect, it } from 'vitest'
import { clock, duration, joinHms, splitHms } from './format'

describe('clock', () => {
  it('formats clock values', () => {
    expect(clock(0)).toBe('00:00')
    expect(clock(59)).toBe('00:59')
    expect(clock(60)).toBe('01:00')
    expect(clock(3600)).toBe('1:00:00')
    expect(clock(3661)).toBe('1:01:01')
    expect(clock(-5)).toBe('00:00')
  })
})

describe('duration', () => {
  it('includes seconds and omits zero parts', () => {
    expect(duration(0)).toBe('0s')
    expect(duration(45)).toBe('45s')
    expect(duration(90)).toBe('1m 30s')
    expect(duration(1800)).toBe('30m')
    expect(duration(3601)).toBe('1h 1s')
    expect(duration(3661)).toBe('1h 1m 1s')
    expect(duration(5400)).toBe('1h 30m')
  })
})

describe('hms helpers', () => {
  it('splits seconds into hours, minutes and seconds', () => {
    expect(splitHms(5415)).toEqual({ h: 1, m: 30, s: 15 })
    expect(splitHms(0)).toEqual({ h: 0, m: 0, s: 0 })
  })

  it('joins and clamps the parts', () => {
    expect(joinHms(1, 30, 15)).toBe(5415)
    expect(joinHms(0, 90, 0)).toBe(59 * 60)
    expect(joinHms(25, 0, 0)).toBe(24 * 3600)
    expect(joinHms(24, 59, 59)).toBe(24 * 3600)
    expect(joinHms(-1, Number.NaN, 5)).toBe(5)
  })
})
