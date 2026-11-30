import { Menu, Tray, nativeImage } from 'electron'
import trayIcon from '../../resources/tray.png?asset'
import type { TimerStatus, TrayCommand, TrayState } from '../shared/types'
import { toggleLabel, trayStatusLine, trayTooltip } from './trayText'

interface Hooks {
  showWindow: () => void
  sendCommand: (cmd: TrayCommand) => void
  requestQuit: () => void
}

let tray: Tray | null = null
let hooks: Hooks | null = null
let current: TrayState = { status: 'idle', name: '', remaining: '' }
let menuKey = ''

export function getTrayStatus(): TimerStatus {
  return current.status
}

function buildMenu(h: Hooks): Menu {
  return Menu.buildFromTemplate([
    { label: trayStatusLine(current), enabled: false },
    { type: 'separator' },
    { label: toggleLabel(current.status), click: () => h.sendCommand('toggle') },
    {
      label: 'Stop and save',
      enabled: current.status !== 'idle',
      click: () => h.sendCommand('stop')
    },
    { type: 'separator' },
    { label: 'Show Named Session Timer', click: () => h.showWindow() },
    { label: 'Quit', click: () => h.requestQuit() }
  ])
}

export function createTray(h: Hooks): void {
  hooks = h
  const image = nativeImage.createFromPath(trayIcon).resize({ width: 22, height: 22 })
  tray = new Tray(image)
  tray.setToolTip(trayTooltip(current))
  tray.on('click', () => h.showWindow())
  tray.setContextMenu(buildMenu(h))
  menuKey = `${current.status}|${current.name}`
}

export function updateTray(state: TrayState): void {
  current = state
  if (!tray || !hooks) return
  tray.setToolTip(trayTooltip(state))
  const key = `${state.status}|${state.name}`
  if (key !== menuKey) {
    menuKey = key
    tray.setContextMenu(buildMenu(hooks))
  }
}
