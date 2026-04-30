import { useEffect, useState } from 'react'
import { DesignSurface } from '../plan/DesignSurface'
import { PlanToolbar } from '../plan/PlanToolbar'
import { SummaryPanel } from '../plan/SummaryPanel'
import { SquareEditorDialog } from '../plan/SquareEditorDialog'
import { PlacementBanner } from '../plan/PlacementBanner'
import { SelectionBanner } from '../plan/SelectionBanner'
import { usePlanStore } from '../plan/planStore'

type SquareTarget = { bedId: string; sx: number; sy: number } | null

export function PlanPage() {
  const [target, setTarget] = useState<SquareTarget>(null)
  const armed = usePlanStore((s) => s.armedCrop)
  const disarm = usePlanStore((s) => s.disarm)
  const clearSelection = usePlanStore((s) => s.clearSelection)
  const selectionSize = usePlanStore((s) => s.selectedSquares.size)

  // Esc cancels armed crop, clears selection, in that order.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (armed) {
        disarm()
      } else if (selectionSize > 0) {
        clearSelection()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [armed, selectionSize, disarm, clearSelection])

  return (
    <div className="flex h-full flex-col">
      <PlanToolbar />
      <PlacementBanner />
      <SelectionBanner />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-auto bg-stone-50 p-6">
          <DesignSurface
            onOpenSquare={(bedId, sx, sy) => setTarget({ bedId, sx, sy })}
          />
          <p data-print-hide className="mt-4 max-w-md text-xs text-stone-400">
            Click + drag empty space to place a bed · drag a bed to move · right-click for actions ·
            click a square to plant · Cmd/Ctrl-click or Shift-click to select multiple.
          </p>
        </div>
        <SummaryPanel />
      </div>
      <SquareEditorDialog target={target} onClose={() => setTarget(null)} />
    </div>
  )
}
