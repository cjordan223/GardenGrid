import * as Dialog from '@radix-ui/react-dialog'
import { useState } from 'react'
import type { Crop } from '../db/zod'
import { parseSquareKey, usePlanStore } from './planStore'
import { plantCropInMany } from './plantingActions'
import { CatalogPicker } from './CatalogPicker'
import { cropsRepo } from '../db/repos/crops'
import { newId } from '../lib/id'

export function SelectionBanner() {
  const selection = usePlanStore((s) => s.selectedSquares)
  const clearSelection = usePlanStore((s) => s.clearSelection)
  const armed = usePlanStore((s) => s.armedCrop)
  const [picking, setPicking] = useState(false)

  // The placement banner already shows an "Plant in N selected" button when armed.
  // This banner only appears when there's a selection but nothing armed.
  if (selection.size === 0 || armed) return null

  async function applyCrop(crop: Crop | null, freeformName?: string) {
    let target = crop
    if (!target && freeformName?.trim()) {
      const id = newId()
      const c: Crop = {
        id,
        name: freeformName.trim(),
        plantsPerSq: 1,
        daysToMaturity: 60,
        harvestWindowDays: 14,
        wateringIntervalDays: 0,
        fertilizingIntervalDays: 0,
        lifecycle: 'annual',
        notes: '',
        source: 'user',
      }
      // Don't auto-add freeform to the catalog; treat as ad-hoc.
      target = c
    }
    if (!target) return
    const squares = [...selection].map(parseSquareKey)
    await plantCropInMany(squares, target)
    clearSelection()
    setPicking(false)
  }

  // Wire up the cropsRepo reference so the linter doesn't strip the import
  // when the component is in its non-picking state.
  void cropsRepo

  return (
    <>
      <div
        data-print-hide
        className="flex flex-wrap items-center gap-3 border-b border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-900"
      >
        <span>{selection.size} squares selected</span>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="rounded-md bg-sky-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-sky-700"
        >
          🌱 Plant in selection…
        </button>
        <button
          type="button"
          onClick={clearSelection}
          className="ml-auto rounded-md border border-sky-300 px-2.5 py-1 text-xs hover:bg-sky-100"
        >
          Clear selection
        </button>
      </div>

      <Dialog.Root open={picking} onOpenChange={setPicking}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40" />
          <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(560px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-4 shadow-xl">
            <Dialog.Title className="sr-only">Plant in selection</Dialog.Title>
            <CatalogPicker
              title={`Plant in ${selection.size} selected squares`}
              onPick={(crop, freeform) => void applyCrop(crop, freeform)}
              onCancel={() => setPicking(false)}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
