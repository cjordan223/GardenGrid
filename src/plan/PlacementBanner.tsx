import { useAppData } from '../data/app-data-context'
import { parseSquareKey, usePlanStore } from './planStore'
import { plantCropInMany } from './plantingActions'

export function PlacementBanner() {
  const armed = usePlanStore((s) => s.armedCrop)
  const disarm = usePlanStore((s) => s.disarm)
  const selection = usePlanStore((s) => s.selectedSquares)
  const clearSelection = usePlanStore((s) => s.clearSelection)
  const { plantingsBySquare, savePlanting } = useAppData()

  if (!armed) return null

  async function plantInSelection() {
    if (!armed) return
    const squares = [...selection].map(parseSquareKey)
    await plantCropInMany(plantingsBySquare, savePlanting, squares, armed)
    clearSelection()
  }

  return (
    <div
      data-print-hide
      className="flex items-center gap-3 border-b border-terra-200 bg-terra-50 px-4 py-2.5 text-sm text-terra-900"
    >
      <span className="font-medium text-terra-700">{armed.name}</span>
      <span className="text-terra-600">— click any empty square to plant</span>
      {selection.size > 0 && (
        <button
          type="button"
          onClick={() => void plantInSelection()}
          className="ml-2 rounded-lg bg-terra-500 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-terra-600"
        >
          Plant in {selection.size} selected
        </button>
      )}
      <button
        type="button"
        onClick={disarm}
        className="ml-auto rounded-lg border border-terra-300 px-3 py-1 text-xs text-terra-700 transition-colors hover:bg-terra-100"
      >
        Cancel
      </button>
    </div>
  )
}
