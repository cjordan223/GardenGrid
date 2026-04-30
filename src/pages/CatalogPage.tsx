import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/schema'
import { cropsRepo } from '../db/repos/crops'
import { CropDialog } from '../catalog/CropDialog'
import { usePlanStore } from '../plan/planStore'
import type { Crop } from '../db/zod'

export function CatalogPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Crop | undefined>(undefined)
  const [adding, setAdding] = useState(false)

  const armCrop = usePlanStore((s) => s.armCrop)
  const crops = useLiveQuery(() => db.crops.orderBy('name').toArray(), [])

  const filtered = useMemo(() => {
    if (!crops) return []
    const q = search.trim().toLowerCase()
    if (!q) return crops
    return crops.filter((c) => c.name.toLowerCase().includes(q))
  }, [crops, search])

  async function handleDelete(c: Crop) {
    if (!confirm(`Delete "${c.name}" from the catalog?`)) return
    await cropsRepo.delete(c.id)
  }

  function handlePlant(c: Crop) {
    armCrop(c)
    navigate('/plan')
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-leaf-800">Crop catalog</h1>
        <div className="ml-auto flex items-center gap-2">
          <input
            type="search"
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-48 rounded-md border border-stone-300 px-3 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-md bg-leaf-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-leaf-700"
          >
            Add crop
          </button>
        </div>
      </div>
      <p className="mt-1 text-sm text-stone-500">
        {crops ? `${filtered.length} of ${crops.length} crops` : 'Loading…'} · Click a row to edit, or
        🌱 to start placing it on the plan.
      </p>

      <div className="mt-4 overflow-hidden rounded-lg border border-leaf-100 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-leaf-50 text-left text-xs uppercase tracking-wide text-leaf-700">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">/sq</th>
              <th className="px-3 py-2">Maturity</th>
              <th className="px-3 py-2">Harvest</th>
              <th className="px-3 py-2">Water</th>
              <th className="px-3 py-2">Fert.</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id}
                className="cursor-pointer border-t border-leaf-50 hover:bg-leaf-50/50"
                onClick={() => setEditing(c)}
              >
                <td className="px-3 py-2 font-medium text-stone-800">
                  <div className="flex items-baseline gap-2">
                    <span>{c.name}</span>
                    {c.source === 'starter' && (
                      <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] uppercase text-stone-500">
                        starter
                      </span>
                    )}
                  </div>
                  {c.notes && (
                    <div className="mt-0.5 line-clamp-1 text-xs text-stone-500">{c.notes}</div>
                  )}
                </td>
                <td className="px-3 py-2 font-mono">{c.plantsPerSq}</td>
                <td className="px-3 py-2">{c.daysToMaturity}d</td>
                <td className="px-3 py-2">{c.harvestWindowDays}d</td>
                <td className="px-3 py-2">{c.wateringIntervalDays}d</td>
                <td className="px-3 py-2">
                  {c.fertilizingIntervalDays > 0 ? `${c.fertilizingIntervalDays}d` : '—'}
                </td>
                <td className="px-3 py-2 text-xs text-stone-500">{c.lifecycle}</td>
                <td className="px-3 py-2 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handlePlant(c)
                      }}
                      className="rounded-md bg-leaf-600 px-2 py-1 text-xs font-medium text-white hover:bg-leaf-700"
                      title={`Place ${c.name} on the plan`}
                    >
                      🌱 Plant
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        void handleDelete(c)
                      }}
                      className="text-xs text-red-600 hover:underline"
                    >
                      delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-sm text-stone-400">
                  {crops?.length ? 'No matches.' : 'Catalog is empty.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(adding || editing) && (
        <CropDialog
          open
          onOpenChange={(v) => {
            if (!v) {
              setAdding(false)
              setEditing(undefined)
            }
          }}
          initial={editing}
        />
      )}
    </div>
  )
}
