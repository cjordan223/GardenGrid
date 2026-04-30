import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { useDerivedTasks } from '../calendar/useDerivedTasks'
import { logsRepo } from '../db/repos/logs'
import { newId } from '../lib/id'
import { todayISO } from '../plan/squareUtils'
import type { Task, TaskKind } from '../calendar/derive'
import type { LogEntry } from '../db/zod'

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
  plant: 'bg-leaf-100 text-leaf-800',
  water: 'bg-sky-100 text-sky-800',
  fertilize: 'bg-amber-100 text-amber-800',
  harvest: 'bg-orange-100 text-orange-800',
}

export function CalendarPage() {
  const tasks = useDerivedTasks(60)
  const [windowDays, setWindowDays] = useState(14)

  const visible = useMemo(
    () => tasks.filter((_, i) => i < windowDays * 8), // soft cap to keep DOM light
    [tasks, windowDays]
  )

  const grouped = useMemo(() => groupByDate(visible), [visible])

  async function markDone(t: Task) {
    await logsRepo.add({
      id: newId(),
      plantingId: t.plantingId,
      kind: KIND_LOG[t.kind],
      occurredOn: todayISO(),
      note: '',
    })
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold text-leaf-800">Calendar</h1>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <span className="text-stone-500">Show next</span>
          <select
            value={windowDays}
            onChange={(e) => setWindowDays(Number(e.target.value))}
            className="rounded border border-stone-300 px-2 py-1"
          >
            <option value={7}>7 days</option>
            <option value={14}>14 days</option>
            <option value={30}>30 days</option>
            <option value={60}>60 days</option>
          </select>
        </div>
      </div>
      <p className="mt-1 text-sm text-stone-500">
        Tasks derived from your plantings + crop intervals + log history. Marking done writes a log
        entry; the next due date advances automatically.
      </p>

      {grouped.length === 0 && (
        <div className="mt-8 rounded-lg border border-dashed border-leaf-300 bg-white p-10 text-center">
          <div className="text-3xl">🌤️</div>
          <p className="mt-2 text-sm text-stone-500">
            Nothing on the schedule. Plant something on the Plan tab.
          </p>
        </div>
      )}

      <div className="mt-6 space-y-4">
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
  onDone: (t: Task) => void
}) {
  const d = parseISO(date)
  const today = todayISO()
  const isToday = date === today
  const isPast = date < today

  return (
    <section
      className={`rounded-lg border ${
        isToday
          ? 'border-leaf-300 bg-leaf-50/40'
          : isPast
          ? 'border-red-200 bg-red-50/30'
          : 'border-stone-200 bg-white'
      }`}
    >
      <header className="flex items-baseline gap-2 px-4 py-2 text-sm">
        <span className="font-semibold text-stone-700">{format(d, 'EEE, MMM d')}</span>
        {isToday && (
          <span className="rounded bg-leaf-200 px-1.5 py-0.5 text-[10px] uppercase text-leaf-800">
            today
          </span>
        )}
        {isPast && (
          <span className="rounded bg-red-200 px-1.5 py-0.5 text-[10px] uppercase text-red-800">
            overdue
          </span>
        )}
        <span className="ml-auto text-xs text-stone-400">{tasks.length} task{tasks.length === 1 ? '' : 's'}</span>
      </header>
      <ul className="divide-y divide-stone-100">
        {tasks.map((t) => (
          <li key={t.id} className="flex items-center gap-3 px-4 py-2 text-sm">
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${KIND_TINT[t.kind]}`}
            >
              {KIND_LABEL[t.kind]}
            </span>
            <span className="font-medium text-stone-700">{t.cropName}</span>
            <button
              type="button"
              onClick={() => void onDone(t)}
              className="ml-auto rounded-md border border-stone-300 px-2 py-1 text-xs text-stone-600 hover:bg-stone-50"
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
  for (const t of tasks) {
    const arr = map.get(t.dueOn) ?? []
    arr.push(t)
    map.set(t.dueOn, arr)
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
}
