import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppData } from '../data/app-data-context'
import { CropDialog } from '../catalog/CropDialog'
import { usePlanStore } from '../plan/planStore'
import type { CatalogCrop, UserCrop } from '../data/zod'

export function CatalogPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<UserCrop | undefined>(undefined)
  const [adding, setAdding] = useState(false)
  const armCrop = usePlanStore((s) => s.armCrop)
  const { catalog, deleteUserCrop } = useAppData()

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return catalog
    return catalog.filter((crop) => crop.name.toLowerCase().includes(q))
  }, [catalog, search])

  async function handleDelete(crop: UserCrop) {
    if (!confirm(`Delete "${crop.name}" from the catalog?`)) return
    await deleteUserCrop(crop.id)
  }

  function handlePlant(crop: CatalogCrop) {
    armCrop(crop)
    navigate('/app/plan')
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-semibold text-leaf-800">Crop Catalog</h1>
        <div className="ml-auto flex items-center gap-2">
          <input
            type="search"
            placeholder="Search crops..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-48 rounded-lg border border-soil-200 bg-white px-3 py-1.5 text-sm text-soil-800 placeholder:text-soil-400 focus:border-leaf-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-lg bg-terra-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-terra-600"
          >
            Add crop
          </button>
        </div>
      </div>
      <p className="mt-1.5 text-sm text-soil-400">
        {filtered.length} of {catalog.length} crops shown — starter crops are read-only; click a custom crop to edit
      </p>

      <div className="mt-4 overflow-hidden rounded-xl border border-soil-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-soil-50 text-left text-xs uppercase tracking-wide text-soil-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-3 py-3">/sq</th>
              <th className="px-3 py-3">Maturity</th>
              <th className="px-3 py-3">Harvest</th>
              <th className="px-3 py-3">Water</th>
              <th className="px-3 py-3">Fert.</th>
              <th className="px-3 py-3">Type</th>
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((crop) => (
              <tr
                key={crop.id}
                className="border-t border-soil-100 transition-colors hover:bg-soil-50/60"
                onClick={() => {
                  if (crop.source === 'user') setEditing(crop)
                }}
              >
                <td className="px-4 py-2.5 font-medium text-soil-800">
                  <div className="flex items-baseline gap-2">
                    <span>{crop.name}</span>
                    {crop.source === 'starter' && (
                      <span className="rounded bg-soil-100 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-soil-400">
                        starter
                      </span>
                    )}
                  </div>
                  {crop.notes && <div className="mt-0.5 line-clamp-1 text-xs text-soil-400">{crop.notes}</div>}
                </td>
                <td className="px-3 py-2.5 font-mono text-soil-600">{crop.plantsPerSq}</td>
                <td className="px-3 py-2.5 text-soil-600">{crop.daysToMaturity}d</td>
                <td className="px-3 py-2.5 text-soil-600">{crop.harvestWindowDays}d</td>
                <td className="px-3 py-2.5 text-soil-600">{crop.wateringIntervalDays}d</td>
                <td className="px-3 py-2.5 text-soil-600">
                  {crop.fertilizingIntervalDays > 0 ? `${crop.fertilizingIntervalDays}d` : '—'}
                </td>
                <td className="px-3 py-2.5 text-xs text-soil-400 capitalize">{crop.lifecycle}</td>
                <td className="px-3 py-2.5 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handlePlant(crop)
                      }}
                      className="rounded-lg bg-leaf-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-leaf-700"
                      title={`Place ${crop.name} on the plan`}
                    >
                      Plant
                    </button>
                    {crop.source === 'user' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          void handleDelete(crop)
                        }}
                        className="text-xs text-red-500 transition-colors hover:text-red-700"
                      >
                        delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-soil-400">
                  {catalog.length ? 'No crops match your search.' : 'Catalog is empty.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(adding || editing) && (
        <CropDialog
          open
          onOpenChange={(value) => {
            if (!value) {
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
