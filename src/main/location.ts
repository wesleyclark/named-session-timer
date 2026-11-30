import { is } from '@electron-toolkit/utils'
import { join } from 'path'
import { pathToFileURL } from 'url'
import type { AppLocation } from './security'

const rendererUrl = is.dev ? process.env['ELECTRON_RENDERER_URL'] : undefined

export const appLocation: AppLocation = {
  devOrigin: rendererUrl ? new URL(rendererUrl).origin : null,
  indexPathname: pathToFileURL(join(__dirname, '../renderer/index.html')).pathname
}
