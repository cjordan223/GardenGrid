import * as Dialog from '@radix-ui/react-dialog'
import { useState } from 'react'
import { useAppData } from '../data/app-data-context'
import type { CatalogCrop } from '../data/zod'
import { parseSquareKey, usePlanStore } from './planStore'
import { plantCropInMany } from './plantingActions'
import { CatalogPicker } from './CatalogPicker'

export function SelectionBanner() {
  const selection = usePlanStore((s) => s.selectedSquares)
  const clearSelection = usePlanStore((s) => s.clearSelection)
  const armed = usePlanStore((s) => s.armedCrop)
  const [picking, setPicking] = useState(false)
  const { plantingsBySquare, savePlanting } = useAppData()

  if (selection.size === 0 || armed) return null

  async function applyCrop(crop: CatalogCrop | null, freeformName?: string) {
    let target = crop
    if (!target && freeformName?.trim()) {
      target = {
        id: `starter:adhoc:${freeformName.trim().toLowerCase()}`,
        name: freeformName.trim(),
        plantsPerSq: 1,
        daysToMaturity: 60,
        harvestWindowDays: 14,
        wateringIntervalDays: 0,
        fertilizingIntervalDays: 0,
        lifecycle: 'annual',
        notes: '',
        source: 'starter',
      }
    }
    if (!target) return
    const squares = [...selection].map(parseSquareKey)
    await plantCropInMany(plantingsBySquare, savePlanting, squares, target)
    clearSelection()
    setPicking(false)
  }

  return (
    <>
      <div
        data-print-hide
        className="flex flex-wrap items-center gap-3 border-b border-leaf-200 bg-leaf-50 px-4 py-2.5 text-sm text-leaf-900"
      >
        <span className="text-leaf-700">{selection.size} squares selected</span>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="rounded-lg bg-leaf-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-leaf-700"
        >
          Plant in selection
        </button>
        <button
          type="button"
          onClick={clearSelection}
          className="ml-auto rounded-lg border border-leaf-300 px-3 py-1 text-xs text-leaf-700 transition-colors hover:bg-leaf-100"
        >
          Clear selection
        </button>
      </div>

      <Dialog.Root open={picking} onOpenChange={setPicking}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-soil-900/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(560px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-4 shadow-xl shadow-soil-900/20">
            <Dialog.Title className="sr-only">Plant in selection</Dialog.Title>
            <CatalogPicker
              title={`Plant in ${selection.size} selected squares`}
              onPick={(nextCrop, freeform) => void applyCrop(nextCrop, freeform)}
              onCancel={() => setPicking(false)}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
