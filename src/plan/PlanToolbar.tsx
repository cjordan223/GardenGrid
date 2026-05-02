import { useState } from 'react'
import { useAppData } from '../data/app-data-context'
import { usePlanStore, ZOOM_STEPS } from './planStore'
import { AddBedDialog } from './AddBedDialog'

export function PlanToolbar() {
  const layoutEditMode = usePlanStore((s) => s.layoutEditMode)
  const toggleLayoutEditMode = usePlanStore((s) => s.toggleLayoutEditMode)
  const zoomLevel = usePlanStore((s) => s.zoomLevel)
  const setZoom = usePlanStore((s) => s.setZoom)
  const bedViewMode = usePlanStore((s) => s.bedViewMode)
  const setBedViewMode = usePlanStore((s) => s.setBedViewMode)
  const [addingBed, setAddingBed] = useState(false)
  const { beds, garden, saveGarden } = useAppData()

  async function handleZoom(nextLevel: number) {
    if (!garden) return
    setZoom(nextLevel)
    await saveGarden({ ...garden, zoomLevel: nextLevel })
  }

  async function handleBedViewMode(nextMode: 'visual' | 'info') {
    if (!garden || nextMode === bedViewMode) return
    setBedViewMode(nextMode)
    await saveGarden({ ...garden, bedViewMode: nextMode })
  }

  return (
    <div
      data-print-hide
      className="flex items-center gap-2 border-b border-soil-200 bg-white px-4 py-2.5 text-sm"
    >
      <button
        type="button"
        onClick={() => setAddingBed(true)}
        disabled={!layoutEditMode}
        className="rounded-lg bg-terra-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-terra-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        + Add bed
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-lg border border-soil-200 px-3 py-1.5 text-sm text-soil-600 transition-colors hover:bg-soil-50"
      >
        Print
      </button>
      <div className="flex items-center rounded-lg border border-soil-200 bg-soil-50 p-0.5">
        {(['visual', 'info'] as const).map((mode) => {
          const active = bedViewMode === mode
          const label = mode === 'visual' ? 'Visual' : 'Info'
          return (
            <button
              key={mode}
              type="button"
              onClick={() => void handleBedViewMode(mode)}
              aria-pressed={active}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                active ? 'bg-white text-leaf-700 shadow-sm' : 'text-soil-500 hover:text-soil-700'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={layoutEditMode}
        onClick={toggleLayoutEditMode}
        className="ml-1 flex shrink-0 items-center gap-2 rounded-full border border-soil-200 px-2.5 py-1 text-xs text-soil-500 transition-colors hover:bg-soil-50"
      >
        <span>Edit layout</span>
        <span
          className={`relative h-5 w-10 rounded-full transition-colors ${
            layoutEditMode ? 'bg-leaf-500' : 'bg-soil-200'
          }`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
              layoutEditMode ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </span>
      </button>
      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={() => void handleZoom(Math.max(0, zoomLevel - 1))}
          disabled={zoomLevel === 0}
          className="rounded-lg border border-soil-200 px-2.5 py-1.5 text-soil-600 transition-colors hover:bg-soil-50 disabled:opacity-30"
          aria-label="Zoom out"
        >
          −
        </button>
        <span className="min-w-[52px] text-center font-mono text-xs text-soil-400">{ZOOM_STEPS[zoomLevel]}px</span>
        <button
          type="button"
          onClick={() => void handleZoom(Math.min(ZOOM_STEPS.length - 1, zoomLevel + 1))}
          disabled={zoomLevel === ZOOM_STEPS.length - 1}
          className="rounded-lg border border-soil-200 px-2.5 py-1.5 text-soil-600 transition-colors hover:bg-soil-50 disabled:opacity-30"
          aria-label="Zoom in"
        >
          +
        </button>
      </div>
      <AddBedDialog
        open={layoutEditMode && addingBed}
        onOpenChange={setAddingBed}
        gardenId={garden?.id}
        existingBeds={beds}
      />
    </div>
  )
}
