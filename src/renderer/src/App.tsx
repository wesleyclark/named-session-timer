import { useCallback, useEffect, useRef, useState } from 'react'
import TimerView from './components/TimerView'
import HistoryView from './components/HistoryView'
import TabBar, { type Tab } from './components/TabBar'
import { useTimer, type FinishInfo } from './useTimer'
import { clock, duration } from './format'
import type { TrayCommand } from '../../shared/types'

export default function App(): React.JSX.Element {
  const [tab, setTab] = useState<Tab>('timer')
  const [name, setName] = useState('')
  const [plannedSec, setPlannedSec] = useState(600)
  const [notes, setNotes] = useState('')
  const [names, setNames] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [savedCount, setSavedCount] = useState(0)
  const [version, setVersion] = useState('')

  const live = useRef({ name, notes })
  useEffect(() => {
    live.current = { name, notes }
  }, [name, notes])

  const refreshNames = useCallback(async () => {
    const totals = await window.api.nameTotals()
    setNames(totals.map((t) => t.name))
  }, [])

  useEffect(() => {
    let ignore = false
    window.api.nameTotals().then((totals) => {
      if (!ignore) setNames(totals.map((t) => t.name))
    })
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    let ignore = false
    window.api.getVersion().then((v) => {
      if (!ignore) setVersion(v)
    })
    return () => {
      ignore = true
    }
  }, [])

  const handleFinish = useCallback(
    async (info: FinishInfo) => {
      const { name: n, notes: nt } = live.current
      try {
        await window.api.saveSession({
          name: n.trim(),
          notes: nt,
          startedAt: info.startedAt,
          endedAt: new Date().toISOString(),
          plannedSec: info.plannedSec,
          actualSec: info.actualSec,
          completed: info.completed
        })
        setMessage(`Saved ${duration(info.actualSec)} for "${n.trim()}"`)
        setNotes('')
        setSavedCount((c) => c + 1)
        if (info.completed) {
          new Notification('Session complete', { body: `${n.trim()}: ${duration(info.actualSec)}` })
        }
        await refreshNames()
      } catch {
        setMessage('Could not save this session. Please try again.')
      }
    },
    [refreshNames]
  )

  const timer = useTimer(handleFinish)
  const trayName = timer.status === 'idle' ? '' : name.trim()
  const trayRemaining = timer.status === 'idle' ? '' : clock(timer.remainingSec)

  useEffect(() => {
    window.api.setTrayState({ status: timer.status, name: trayName, remaining: trayRemaining })
  }, [timer.status, trayName, trayRemaining])

  const commandRef = useRef<(cmd: TrayCommand) => void>(() => {})
  useEffect(() => {
    commandRef.current = (cmd) => {
      if (cmd === 'stop') {
        timer.stop()
        return
      }
      if (timer.status === 'running') timer.pause()
      else if (timer.status === 'paused') timer.resume()
      else if (name.trim() && plannedSec > 0) {
        setTab('timer')
        setMessage('')
        timer.start(plannedSec)
      } else {
        setTab('timer')
        setMessage('Enter a session name to start.')
      }
    }
  })

  useEffect(() => window.api.onTrayCommand((cmd) => commandRef.current(cmd)), [])

  useEffect(() => {
    document.title =
      timer.status === 'idle' ? 'Named Session Timer' : `${clock(timer.remainingSec)} · ${name}`
  }, [timer.status, timer.remainingSec, name])

  return (
    <>
      <TabBar tab={tab} onChange={setTab} />
      {tab === 'timer' ? (
        <TimerView
          status={timer.status}
          name={name}
          plannedSec={plannedSec}
          notes={notes}
          names={names}
          remainingSec={timer.remainingSec}
          progress={timer.progress}
          message={message}
          onName={setName}
          onPlannedSec={setPlannedSec}
          onNotes={setNotes}
          onStart={() => {
            setMessage('')
            timer.start(plannedSec)
          }}
          onPause={timer.pause}
          onResume={timer.resume}
          onStop={timer.stop}
        />
      ) : (
        <HistoryView refreshKey={savedCount} />
      )}
      {version && <footer className="app-version">Version {version}</footer>}
    </>
  )
}
