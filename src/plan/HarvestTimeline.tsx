import { useMemo } from 'react'
import { addMonths, differenceInDays, format, startOfMonth } from 'date-fns'
import { useAppData } from '../data/app-data-context'
import type { Planting } from '../data/zod'
import { harvestEndDate, harvestStartDate } from './squareUtils'

const TIMELINE_MONTHS = 12

export function HarvestTimeline() {
  const { plantings } = useAppData()

  const { rangeStart, totalDays, months } = useMemo(() => {
    const start = startOfMonth(new Date())
    const end = addMonths(start, TIMELINE_MONTHS)
    const monthList: Date[] = []
    for (let i = 0; i < TIMELINE_MONTHS; i++) monthList.push(addMonths(start, i))
    return {
      rangeStart: start,
      totalDays: differenceInDays(end, start),
      months: monthList,
    }
  }, [])

  const grouped = useMemo(() => {
    const map = new Map<string, Planting[]>()
    for (const planting of plantings) {
      const list = map.get(planting.cropName) ?? []
      list.push(planting)
      map.set(planting.cropName, list)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [plantings])

  if (plantings.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-soil-200 p-4 text-center text-xs text-soil-400">
        No plantings yet.
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-soil-200 bg-white text-xs">
      <div
        className="grid border-b border-soil-100 bg-soil-50 text-soil-500"
        style={{ gridTemplateColumns: `120px repeat(${TIMELINE_MONTHS}, 1fr)` }}
      >
        <div className="px-2 py-1.5">Crop</div>
        {months.map((month, index) => (
          <div
            key={index}
            className={`border-l border-soil-100 px-1 py-1.5 text-center ${index % 2 ? 'bg-soil-50/60' : ''}`}
          >
            {format(month, 'MMM')}
          </div>
        ))}
      </div>
      {grouped.map(([crop, list]) => (
        <div
          key={crop}
          className="grid border-t border-soil-100"
          style={{
            gridTemplateColumns: `120px repeat(${TIMELINE_MONTHS}, 1fr)`,
            minHeight: 26,
          }}
        >
          <div className="px-2 py-1.5 font-medium text-soil-700">{crop}</div>
          <div className="relative border-l border-soil-100" style={{ gridColumn: `2 / span ${TIMELINE_MONTHS}` }}>
            {list.map((planting) => {
              const start = harvestStartDate(planting)
              const end = harvestEndDate(planting)
              const startDays = Math.max(0, differenceInDays(start, rangeStart))
              const endDays = Math.min(totalDays, differenceInDays(end, rangeStart))
              if (endDays <= 0 || startDays >= totalDays) return null
              const left = (startDays / totalDays) * 100
              const width = ((endDays - startDays) / totalDays) * 100
              return (
                <div
                  key={planting.id}
                  title={`${planting.cropName}: ${format(start, 'MMM d')} → ${format(end, 'MMM d')}`}
                  style={{ left: `${left}%`, width: `${Math.max(width, 0.5)}%` }}
                  className="absolute bottom-1 top-1 rounded bg-terra-400/70"
                />
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
