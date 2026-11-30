export interface AppLocation {
  devOrigin: string | null
  indexPathname: string
}

export function isAppUrl(raw: string, loc: AppLocation): boolean {
  try {
    const url = new URL(raw)
    if (loc.devOrigin) return url.origin === loc.devOrigin
    return url.protocol === 'file:' && url.pathname === loc.indexPathname
  } catch {
    return false
  }
}

export function isSafeExternalUrl(raw: string): boolean {
  try {
    return new URL(raw).protocol === 'https:'
  } catch {
    return false
  }
}
