import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/schema'

export function Totals() {
  const stats = useLiveQuery(async () => {
    const beds = await db.beds.toArray()
    const plantings = await db.plantings.toArray()

    const totalSquares = beds.reduce((sum, b) => sum + b.w * b.h, 0)

    const occupied = new Set<string>()
    for (const p of plantings) {
      occupied.add(`${p.bedId}:${p.sx}:${p.sy}`)
    }
    const planted = occupied.size

    return {
      bedsCount: beds.length,
      totalSquares,
      planted,
      pct: totalSquares > 0 ? Math.round((planted / totalSquares) * 100) : 0,
    }
  }, [])

  if (!stats) return null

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
