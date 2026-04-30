import * as Dialog from '@radix-ui/react-dialog'
import { useState } from 'react'
import { Bed as BedSchema } from '../db/zod'
import type { Bed } from '../db/zod'
import { bedsRepo } from '../db/repos/beds'
import { newId } from '../lib/id'

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void
  gardenId: string | undefined
  existingBeds: Bed[]
}

/**
 * Find the smallest top-left position where a w×h bed fits without overlap.
 * Searches a limited region; falls back to (0, max-bottom) if nothing fits.
 */
function findFreeSlot(w: number, h: number, beds: Bed[]): { x: number; y: number } {
  for (let y = 0; y < 40; y++) {
    for (let x = 0; x < 40; x++) {
      const candidate = { x, y, w, h }
      if (!beds.some((b) => overlap(candidate, b))) return { x, y }
    }
  }
  const maxBottom = beds.reduce((m, b) => Math.max(m, b.y + b.h), 0)
  return { x: 0, y: maxBottom + 1 }
}

function overlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number }
) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export function AddBedDialog({ open, onOpenChange, gardenId, existingBeds }: Props) {
  const [w, setW] = useState(4)
  const [h, setH] = useState(4)
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function create() {
    if (!gardenId) return
    setError(null)
    try {
      const slot = findFreeSlot(w, h, existingBeds)
      const bed = BedSchema.parse({
        id: newId(),
        gardenId,
        x: slot.x,
        y: slot.y,
        w,
        h,
        title,
        updatedAt: 0,
      })
      await bedsRepo.put(bed)
      onOpenChange(false)
      setTitle('')
      setW(4)
      setH(4)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(420px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-5 shadow-xl">
          <Dialog.Title className="text-lg font-semibold text-leaf-800">Add a bed</Dialog.Title>
          <Dialog.Description className="mt-0.5 text-sm text-stone-500">
            Sized in 1ft squares. The bed lands at the first empty slot.
          </Dialog.Description>
          <div className="mt-4 space-y-3 text-sm">
            <label className="flex flex-col gap-1">
              <span className="text-xs uppercase tracking-wide text-stone-500">Title (optional)</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded border border-stone-300 px-2 py-1.5"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-wide text-stone-500">Width</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={w}
                  onChange={(e) => setW(Math.min(20, Math.max(1, Number(e.target.value || 1))))}
                  className="rounded border border-stone-300 px-2 py-1.5"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-wide text-stone-500">Height</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={h}
                  onChange={(e) => setH(Math.min(20, Math.max(1, Number(e.target.value || 1))))}
                  className="rounded border border-stone-300 px-2 py-1.5"
                />
              </label>
            </div>
            {error && <div className="text-xs text-red-600">{error}</div>}
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-md border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-50"
              >
                Cancel
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={() => void create()}
              className="rounded-md bg-leaf-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-leaf-700"
            >
              Add {w}×{h}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
