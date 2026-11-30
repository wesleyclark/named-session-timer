import { describe, expect, it } from 'vitest'
import type { TrayState } from '../shared/types'
import { isTrayState, toggleLabel, trayStatusLine, trayTooltip, truncate } from './trayText'

const running: TrayState = { status: 'running', name: "Wheelock's Latin", remaining: '42:10' }

describe('tray text', () => {
  it('builds tooltips for each status', () => {
    expect(trayTooltip({ status: 'idle', name: '', remaining: '' })).toBe('Named Session Timer')
    expect(trayTooltip(running)).toBe("Wheelock's Latin — 42:10 left")
    expect(trayTooltip({ ...running, status: 'paused' })).toBe(
      "Wheelock's Latin — 42:10 left (paused)"
    )
  })

  it('builds menu status lines', () => {
    expect(trayStatusLine({ status: 'idle', name: '', remaining: '' })).toBe('Idle')
    expect(trayStatusLine(running)).toBe("Running: Wheelock's Latin")
    expect(trayStatusLine({ ...running, status: 'paused' })).toBe("Paused: Wheelock's Latin")
  })

  it('labels the toggle action', () => {
    expect(toggleLabel('idle')).toBe('Start session')
    expect(toggleLabel('running')).toBe('Pause')
    expect(toggleLabel('paused')).toBe('Resume')
  })

  it('truncates long names', () => {
    const out = truncate('a'.repeat(100))
    expect(out).toHaveLength(60)
    expect(out.endsWith('…')).toBe(true)
    expect(truncate('short')).toBe('short')
  })

  it('validates tray state payloads', () => {
    expect(isTrayState(running)).toBe(true)
    expect(isTrayState(null)).toBe(false)
    expect(isTrayState({ ...running, status: 'bogus' })).toBe(false)
    expect(isTrayState({ ...running, name: 5 })).toBe(false)
    expect(isTrayState({ ...running, name: 'x'.repeat(501) })).toBe(false)
  })
})
