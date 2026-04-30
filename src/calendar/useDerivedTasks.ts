import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db } from '../db/schema'
import { deriveTasks, type Task } from './derive'
import { todayISO } from '../plan/squareUtils'

export function useDerivedTasks(windowDays = 60): Task[] {
  const plantings = useLiveQuery(() => db.plantings.toArray(), [])
  const crops = useLiveQuery(() => db.crops.toArray(), [])
  const logs = useLiveQuery(() => db.logEntries.toArray(), [])

  return useMemo(() => {
    if (!plantings || !crops || !logs) return []
    const now = todayISO()
    const start = addDaysISO(now, -7) // include slightly-overdue items
    const end = addDaysISO(now, windowDays)
    return deriveTasks({ plantings, crops, logs, start, end, now })
  }, [plantings, crops, logs, windowDays])
}

function addDaysISO(iso: string, days: number) {
  const d = new Date(iso)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
