import { parseSquareKey, usePlanStore } from './planStore'
import { plantCropInMany } from './plantingActions'

export function PlacementBanner() {
  const armed = usePlanStore((s) => s.armedCrop)
  const disarm = usePlanStore((s) => s.disarm)
  const selection = usePlanStore((s) => s.selectedSquares)
  const clearSelection = usePlanStore((s) => s.clearSelection)

  if (!armed) return null

  async function plantInSelection() {
    if (!armed) return
    const squares = [...selection].map(parseSquareKey)
    await plantCropInMany(squares, armed)
    clearSelection()
  }

  return (
    <div
      data-print-hide
      className="flex items-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900"
    >
      <span className="text-base">🌱</span>
      <span>
        Placing <strong>{armed.name}</strong>{' '}
        <span className="text-amber-700">— click any square (Esc to cancel)</span>
      </span>
      {selection.size > 0 && (
        <button
          type="button"
          onClick={() => void plantInSelection()}
          className="ml-2 rounded-md bg-amber-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700"
        >
          Plant in {selection.size} selected
        </button>
      )}
      <button
        type="button"
        onClick={disarm}
        className="ml-auto rounded-md border border-amber-300 px-2.5 py-1 text-xs hover:bg-amber-100"
      >
        Cancel
      </button>
    </div>
  )
}
