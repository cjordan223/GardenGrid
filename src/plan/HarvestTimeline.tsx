import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { addMonths, differenceInDays, format, startOfMonth } from 'date-fns'
import { db } from '../db/schema'
import type { Planting } from '../db/zod'
import { harvestEndDate, harvestStartDate } from './squareUtils'

const TIMELINE_MONTHS = 12

export function HarvestTimeline() {
  const plantings = useLiveQuery(() => db.plantings.toArray(), [])

  const { rangeStart, totalDays, months } = useMemo(() => {
    const start = startOfMonth(new Date())
    const end = addMonths(start, TIMELINE_MONTHS)
    const months: Date[] = []
    for (let i = 0; i < TIMELINE_MONTHS; i++) months.push(addMonths(start, i))
    return {
      rangeStart: start,
      totalDays: differenceInDays(end, start),
      months,
    }
  }, [])

  const grouped = useMemo(() => {
    const map = new Map<string, Planting[]>()
    for (const p of plantings ?? []) {
      const arr = map.get(p.cropName) ?? []
      arr.push(p)
      map.set(p.cropName, arr)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [plantings])

  if (!plantings || plantings.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-stone-200 p-3 text-center text-xs text-stone-400">
        No plantings yet.
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-md border border-leaf-100 bg-white text-xs">
      <div
        className="grid border-b border-leaf-100 bg-leaf-50/60 text-stone-500"
        style={{ gridTemplateColumns: `120px repeat(${TIMELINE_MONTHS}, 1fr)` }}
      >
        <div className="px-2 py-1">Crop</div>
        {months.map((m, i) => (
          <div
            key={i}
            className={`border-l border-leaf-100 px-1 py-1 text-center ${
              i % 2 ? 'bg-leaf-50' : ''
            }`}
          >
            {format(m, 'MMM')}
          </div>
        ))}
      </div>
      {grouped.map(([crop, list]) => (
        <div
          key={crop}
          className="grid border-t border-leaf-50"
          style={{
            gridTemplateColumns: `120px repeat(${TIMELINE_MONTHS}, 1fr)`,
            minHeight: 26,
          }}
        >
          <div className="px-2 py-1 font-medium text-stone-700">{crop}</div>
          <div
            className="relative border-l border-leaf-100"
            style={{ gridColumn: `2 / span ${TIMELINE_MONTHS}` }}
          >
            {list.map((p) => {
              const s = harvestStartDate(p)
              const e = harvestEndDate(p)
              const startDays = Math.max(0, differenceInDays(s, rangeStart))
              const endDays = Math.min(totalDays, differenceInDays(e, rangeStart))
              if (endDays <= 0 || startDays >= totalDays) return null
              const left = (startDays / totalDays) * 100
              const width = ((endDays - startDays) / totalDays) * 100
              return (
                <div
                  key={p.id}
                  title={`${p.cropName}: ${format(s, 'MMM d')} → ${format(e, 'MMM d')}`}
                  style={{ left: `${left}%`, width: `${Math.max(width, 0.5)}%` }}
                  className="absolute top-1 bottom-1 rounded bg-leaf-400/80"
                />
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
