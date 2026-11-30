import { describe, expect, it } from 'vitest'
import { isAppUrl, isSafeExternalUrl, type AppLocation } from './security'

const prod: AppLocation = {
  devOrigin: null,
  indexPathname: '/opt/Named%20Session%20Timer/resources/app.asar/out/renderer/index.html'
}
const dev: AppLocation = { devOrigin: 'http://localhost:5173', indexPathname: '/unused' }

describe('security helpers', () => {
  it('accepts only the packaged index page in production', () => {
    expect(
      isAppUrl(
        'file:///opt/Named%20Session%20Timer/resources/app.asar/out/renderer/index.html#x',
        prod
      )
    ).toBe(true)
    expect(isAppUrl('file:///etc/passwd', prod)).toBe(false)
    expect(isAppUrl('https://example.com/', prod)).toBe(false)
    expect(isAppUrl('not a url', prod)).toBe(false)
  })

  it('accepts only the dev server origin in development', () => {
    expect(isAppUrl('http://localhost:5173/', dev)).toBe(true)
    expect(isAppUrl('http://localhost:5173.evil.com/', dev)).toBe(false)
    expect(isAppUrl('https://example.com/', dev)).toBe(false)
  })

  it('allows only https external links', () => {
    expect(isSafeExternalUrl('https://example.com/x')).toBe(true)
    expect(isSafeExternalUrl('http://example.com/')).toBe(false)
    expect(isSafeExternalUrl('file:///etc/passwd')).toBe(false)
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeExternalUrl('nonsense')).toBe(false)
  })
})
