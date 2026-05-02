import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { useDerivedTasks } from '../calendar/useDerivedTasks'
import { useAppData } from '../data/app-data-context'
import { newId } from '../lib/id'
import { todayISO } from '../plan/squareUtils'
import type { Task, TaskKind } from '../calendar/derive'
import type { LogEntry } from '../data/zod'

const KIND_LABEL: Record<TaskKind, string> = {
  plant: 'Plant',
  water: 'Water',
  fertilize: 'Fertilize',
  harvest: 'Harvest',
}

const KIND_LOG: Record<TaskKind, LogEntry['kind']> = {
  plant: 'planted',
  water: 'watered',
  fertilize: 'fertilized',
  harvest: 'harvested',
}

const KIND_TINT: Record<TaskKind, string> = {
  plant: 'bg-leaf-100 text-leaf-700',
  water: 'bg-sky-100 text-sky-700',
  fertilize: 'bg-amber-100 text-amber-700',
  harvest: 'bg-terra-100 text-terra-700',
}

export function CalendarPage() {
  const { addLog } = useAppData()
  const tasks = useDerivedTasks(60)
  const [windowDays, setWindowDays] = useState(14)

  const visible = useMemo(() => tasks.filter((_, index) => index < windowDays * 8), [tasks, windowDays])
  const grouped = useMemo(() => groupByDate(visible), [visible])

  async function markDone(task: Task) {
    await addLog({
      id: newId(),
      plantingId: task.plantingId,
      kind: KIND_LOG[task.kind],
      occurredOn: todayISO(),
      note: '',
    })
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-2xl font-semibold text-leaf-800">Calendar</h1>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <span className="text-soil-400">Show next</span>
          <select
            value={windowDays}
            onChange={(e) => setWindowDays(Number(e.target.value))}
            className="rounded-lg border border-soil-200 bg-white px-2 py-1.5 text-sm text-soil-700 focus:border-leaf-400 focus:outline-none"
          >
            <option value={7}>7 days</option>
            <option value={14}>14 days</option>
            <option value={30}>30 days</option>
            <option value={60}>60 days</option>
          </select>
        </div>
      </div>
      <p className="mt-1.5 text-sm text-soil-400">
        Tasks derived from your plantings and log history — marking done advances the next due date automatically.
      </p>

      {grouped.length === 0 && (
        <div className="mt-10 rounded-xl border border-dashed border-leaf-300 bg-white p-12 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-leaf-50 flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-leaf-400">
              <circle cx="12" cy="12" r="9"/>
              <path d="M12 6v6l4 2"/>
            </svg>
          </div>
          <p className="text-sm font-medium text-soil-600">Nothing scheduled</p>
          <p className="mt-1 text-sm text-soil-400">Plant something on the Plan tab to get started.</p>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {grouped.map(([date, dayTasks]) => (
          <DayBlock key={date} date={date} tasks={dayTasks} onDone={markDone} />
        ))}
      </div>
    </div>
  )
}

function DayBlock({
  date,
  tasks,
  onDone,
}: {
  date: string
  tasks: Task[]
  onDone: (task: Task) => void
}) {
  const parsed = parseISO(date)
  const today = todayISO()
  const isToday = date === today
  const isPast = date < today

  return (
    <section
      className={`rounded-xl border overflow-hidden ${
        isToday
          ? 'border-leaf-300 bg-white'
          : isPast
          ? 'border-red-200 bg-white'
          : 'border-soil-200 bg-white'
      }`}
    >
      <header className={`flex items-baseline gap-2 px-4 py-2.5 text-sm ${
        isToday ? 'bg-leaf-50' : isPast ? 'bg-red-50/60' : 'bg-soil-50/60'
      }`}>
        <span className="font-semibold text-soil-700">{format(parsed, 'EEE, MMM d')}</span>
        {isToday && (
          <span className="rounded-full bg-leaf-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-leaf-800">
            today
          </span>
        )}
        {isPast && (
          <span className="rounded-full bg-red-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-red-800">
            overdue
          </span>
        )}
        <span className="ml-auto text-xs text-soil-400">
          {tasks.length} task{tasks.length === 1 ? '' : 's'}
        </span>
      </header>
      <ul className="divide-y divide-soil-100">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${KIND_TINT[task.kind]}`}>
              {KIND_LABEL[task.kind]}
            </span>
            <span className="font-medium text-soil-700">{task.cropName}</span>
            <button
              type="button"
              onClick={() => void onDone(task)}
              className="ml-auto rounded-lg border border-soil-200 px-2.5 py-1 text-xs text-soil-600 transition-colors hover:bg-soil-50"
            >
              Mark done
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function groupByDate(tasks: Task[]): Array<[string, Task[]]> {
  const map = new Map<string, Task[]>()
  for (const task of tasks) {
    const list = map.get(task.dueOn) ?? []
    list.push(task)
    map.set(task.dueOn, list)
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
}
