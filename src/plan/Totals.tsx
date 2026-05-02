import { useMemo } from 'react'
import { useAppData } from '../data/app-data-context'

export function Totals() {
  const { beds, plantings } = useAppData()
  const stats = useMemo(() => {
    const totalSquares = beds.reduce((sum, bed) => sum + bed.w * bed.h, 0)
    const occupied = new Set<string>()
    for (const planting of plantings) occupied.add(`${planting.bedId}:${planting.sx}:${planting.sy}`)
    const planted = occupied.size
    return {
      bedsCount: beds.length,
      totalSquares,
      planted,
      pct: totalSquares > 0 ? Math.round((planted / totalSquares) * 100) : 0,
    }
  }, [beds, plantings])

  return (
    <dl className="grid grid-cols-2 gap-y-2">
      <Stat label="Beds" value={stats.bedsCount} />
      <Stat label="Squares" value={stats.totalSquares} />
      <Stat label="Planted" value={stats.planted} />
      <Stat label="% planted" value={`${stats.pct}%`} />
    </dl>
  )
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs uppercase tracking-wide text-stone-400">{label}</dt>
      <dd className="font-mono text-base text-stone-700">{value}</dd>
    </div>
  )
}
