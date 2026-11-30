export const MAX_DURATION_SEC = 24 * 3600

const pad = (n: number): string => String(n).padStart(2, '0')

export function clock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`
}

export function duration(totalSec: number): string {
  const t = Math.max(0, Math.floor(totalSec))
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = t % 60
  const parts: string[] = []
  if (h) parts.push(`${h}h`)
  if (m) parts.push(`${m}m`)
  if (s) parts.push(`${s}s`)
  return parts.length > 0 ? parts.join(' ') : '0s'
}

export function splitHms(totalSec: number): { h: number; m: number; s: number } {
  const t = Math.max(0, Math.floor(totalSec))
  return { h: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 }
}

export function joinHms(h: number, m: number, s: number): number {
  const clamp = (n: number, max: number): number =>
    Math.min(max, Math.max(0, Math.floor(Number.isFinite(n) ? n : 0)))
  return Math.min(MAX_DURATION_SEC, clamp(h, 24) * 3600 + clamp(m, 59) * 60 + clamp(s, 59))
}
