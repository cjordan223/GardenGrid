import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/schema'
import { bedsRepo } from '../db/repos/beds'
import { usePlanStore, ZOOM_STEPS } from './planStore'
import { AddBedDialog } from './AddBedDialog'

export function PlanToolbar() {
  const zoomLevel = usePlanStore((s) => s.zoomLevel)
  const zoomIn = usePlanStore((s) => s.zoomIn)
  const zoomOut = usePlanStore((s) => s.zoomOut)

  const [addingBed, setAddingBed] = useState(false)
  const garden = useLiveQuery(() => db.gardens.toCollection().first(), [])
  const beds = useLiveQuery(
    async () => (garden ? bedsRepo.byGarden(garden.id) : []),
    [garden?.id]
  )

  return (
    <div
      data-print-hide
      className="flex items-center gap-2 border-b border-leaf-100 bg-white px-4 py-2 text-sm"
    >
      <button
        type="button"
        onClick={() => setAddingBed(true)}
        className="rounded border border-stone-300 px-2 py-1 hover:bg-stone-50"
      >
        + Add bed
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded border border-stone-300 px-2 py-1 hover:bg-stone-50"
      >
        Print
      </button>
      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={zoomOut}
          disabled={zoomLevel === 0}
          className="rounded border border-stone-300 px-2 py-1 hover:bg-stone-50 disabled:opacity-40"
          aria-label="Zoom out"
        >
          −
        </button>
        <span className="font-mono text-xs text-stone-500">{ZOOM_STEPS[zoomLevel]}px</span>
        <button
          type="button"
          onClick={zoomIn}
          disabled={zoomLevel === ZOOM_STEPS.length - 1}
          className="rounded border border-stone-300 px-2 py-1 hover:bg-stone-50 disabled:opacity-40"
          aria-label="Zoom in"
        >
          +
        </button>
      </div>
      <AddBedDialog
        open={addingBed}
        onOpenChange={setAddingBed}
        gardenId={garden?.id}
        existingBeds={beds ?? []}
      />
    </div>
  )
}
