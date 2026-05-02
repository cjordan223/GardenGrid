import { useMemo } from 'react'
import { useAppData } from '../data/app-data-context'
import { deriveTasks, type Task } from './derive'
import { todayISO } from '../plan/squareUtils'

export function useDerivedTasks(windowDays = 60): Task[] {
  const { catalog, logs, plantings } = useAppData()

  return useMemo(() => {
    const now = todayISO()
    const start = addDaysISO(now, -7)
    const end = addDaysISO(now, windowDays)
    return deriveTasks({ plantings, crops: catalog, logs, start, end, now })
  }, [catalog, logs, plantings, windowDays])
}

function addDaysISO(iso: string, days: number) {
  const date = new Date(iso)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
