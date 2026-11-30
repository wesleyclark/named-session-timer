import { describe, expect, it } from 'vitest'
import type { Session } from '../shared/types'
import { csvCell, exportFileName, toCsv, toHms, toJson } from './export'

const base: Session = {
  id: 1,
  name: "Wheelock's Latin",
  notes: 'Ch. 4, "3rd declension"',
  startedAt: '2026-11-30T15:00:00.000Z',
  endedAt: '2026-11-30T16:00:00.000Z',
  plannedSec: 3600,
  actualSec: 3661,
  completed: true
}

describe('csvCell', () => {
  it('leaves simple text alone', () => {
    expect(csvCell('abc')).toBe('abc')
    expect(csvCell("Wheelock's")).toBe("Wheelock's")
    expect(csvCell(3600)).toBe('3600')
    expect(csvCell(true)).toBe('true')
  })

  it('quotes commas, quotes and line breaks', () => {
    expect(csvCell('a,b')).toBe('"a,b"')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(csvCell('line1\nline2')).toBe('"line1\nline2"')
  })

  it('guards formula-like text only when asked', () => {
    expect(csvCell('=1+1', true)).toBe("'=1+1")
    expect(csvCell('@x', true)).toBe("'@x")
    expect(csvCell('=1+1')).toBe('=1+1')
  })
})

describe('toHms', () => {
  it('pads every part', () => {
    expect(toHms(0)).toBe('00:00:00')
    expect(toHms(3661)).toBe('01:01:01')
    expect(toHms(86399)).toBe('23:59:59')
  })
})

describe('toCsv', () => {
  it('writes a BOM, header, CRLF rows and escaped fields', () => {
    const lines = toCsv([base]).split('\r\n')
    expect(lines[0]).toBe(
      '\uFEFFid,name,notes,startedAt,endedAt,plannedSec,actualSec,actualHms,completed'
    )
    expect(lines[1]).toBe(
      `1,Wheelock's Latin,"Ch. 4, ""3rd declension""",2026-11-30T15:00:00.000Z,2026-11-30T16:00:00.000Z,3600,3661,01:01:01,true`
    )
    expect(lines[2]).toBe('')
  })

  it('orders rows oldest first', () => {
    const later: Session = { ...base, id: 2, startedAt: '2026-12-01T10:00:00.000Z' }
    const lines = toCsv([later, base]).split('\r\n')
    expect(lines[1].startsWith('1,')).toBe(true)
    expect(lines[2].startsWith('2,')).toBe(true)
  })

  it('exports only a header when there are no sessions', () => {
    expect(toCsv([]).split('\r\n')).toHaveLength(2)
  })
})

describe('toJson', () => {
  it('wraps sessions with metadata', () => {
    const at = new Date('2026-11-30T20:00:00.000Z')
    const parsed = JSON.parse(toJson([base], at))
    expect(parsed.version).toBe(1)
    expect(parsed.exportedAt).toBe(at.toISOString())
    expect(parsed.count).toBe(1)
    expect(parsed.sessions[0]).toEqual(base)
  })
})

describe('exportFileName', () => {
  it('builds a unique default filename', () => {
    expect(exportFileName('csv', new Date(2026, 10, 30, 14, 5, 9))).toBe(
      'named-session-timer-sessions-2026-11-30-140509.csv'
    )
    expect(exportFileName('json', new Date(2026, 0, 5, 9, 3, 7))).toBe(
      'named-session-timer-sessions-2026-01-05-090307.json'
    )
  })
})
