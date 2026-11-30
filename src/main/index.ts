import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { join } from 'path'
import { electronApp, is, optimizer } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { closeDb, initDb } from './db'
import { registerIpc } from './ipc'
import { createTray, getTrayStatus, updateTray } from './tray'
import { isTrayState } from './trayText'
import type { TrayCommand } from '../shared/types'
import { pathToFileURL } from 'url'
import { isAppUrl, isSafeExternalUrl, type AppLocation } from './security'

if (is.dev) {
  app.setPath('userData', `${app.getPath('userData')}-dev`)
}
let mainWindow: BrowserWindow | null = null
let quitting = false

const rendererUrl = is.dev ? process.env['ELECTRON_RENDERER_URL'] : undefined
const appLocation: AppLocation = {
  devOrigin: rendererUrl ? new URL(rendererUrl).origin : null,
  indexPathname: pathToFileURL(join(__dirname, '../renderer/index.html')).pathname
}

app.on('web-contents-created', (_event, contents) => {
  contents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url, appLocation)) event.preventDefault()
  })
  contents.on('will-attach-webview', (event) => event.preventDefault())
})

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true
    }
  })

  mainWindow.on('ready-to-show', () => mainWindow?.show())

  mainWindow.on('close', (event) => {
    if (!quitting && getTrayStatus() !== 'idle') {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeExternalUrl(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    void mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    void mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function showWindow(): void {
  if (!mainWindow) {
    createWindow()
    return
  }
  if (mainWindow.isMinimized()) mainWindow.restore()
  mainWindow.show()
  mainWindow.focus()
}

function sendCommand(cmd: TrayCommand): void {
  if (cmd === 'toggle' && getTrayStatus() === 'idle') showWindow()
  mainWindow?.webContents.send('tray:command', cmd)
}

async function requestQuit(): Promise<void> {
  if (getTrayStatus() !== 'idle') {
    const { response } = await dialog.showMessageBox({
      type: 'warning',
      buttons: ['Keep running', 'Quit and discard'],
      defaultId: 0,
      cancelId: 0,
      message: 'A named session is still in progress.',
      detail: 'Quitting now discards it. Use "Stop and save" first to keep the time.'
    })
    if (response === 0) return
  }
  quitting = true
  app.quit()
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => showWindow())

  void app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.electron')
    app.on('browser-window-created', (_, window) => optimizer.watchWindowShortcuts(window))

    initDb()
    registerIpc()
    ipcMain.on('tray:state', (_e, state: unknown) => {
      if (isTrayState(state)) updateTray(state)
    })

    createTray({ showWindow, sendCommand, requestQuit: () => void requestQuit() })
    createWindow()

    app.on('activate', () => showWindow())
  })

  app.on('before-quit', () => {
    quitting = true
  })
  app.on('will-quit', () => closeDb())
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
