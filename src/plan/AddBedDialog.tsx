import * as Dialog from '@radix-ui/react-dialog'
import { useState } from 'react'
import { useAppData } from '../data/app-data-context'
import { Bed as BedSchema } from '../data/zod'
import type { Bed } from '../data/zod'
import { newId } from '../lib/id'

type Props = {
  open: boolean
  onOpenChange: (v: boolean) => void
  gardenId: string | undefined
  existingBeds: Bed[]
}

function findFreeSlot(w: number, h: number, beds: Bed[]): { x: number; y: number } {
  for (let y = 0; y < 40; y++) {
    for (let x = 0; x < 40; x++) {
      const candidate = { x, y, w, h }
      if (!beds.some((bed) => overlap(candidate, bed))) return { x, y }
    }
  }
  const maxBottom = beds.reduce((max, bed) => Math.max(max, bed.y + bed.h), 0)
  return { x: 0, y: maxBottom + 1 }
}

function overlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number }
) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

const inputClass = 'rounded-lg border border-soil-200 px-3 py-2 text-sm text-soil-800 transition-colors focus:border-leaf-400 focus:outline-none'

export function AddBedDialog({ open, onOpenChange, gardenId, existingBeds }: Props) {
  const { saveBed } = useAppData()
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
        updatedAt: new Date().toISOString(),
      })
      await saveBed(bed)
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
        <Dialog.Overlay className="fixed inset-0 bg-soil-900/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(420px,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-xl shadow-soil-900/20">
          <Dialog.Title className="font-display text-lg font-semibold text-leaf-800">Add a bed</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-soil-400">
            Sized in 1-foot squares. Placed at the first available slot.
          </Dialog.Description>
          <div className="mt-4 space-y-3 text-sm">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs uppercase tracking-wide text-soil-400">Title (optional)</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs uppercase tracking-wide text-soil-400">Width</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={w}
                  onChange={(e) => setW(Math.min(20, Math.max(1, Number(e.target.value || 1))))}
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs uppercase tracking-wide text-soil-400">Height</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={h}
                  onChange={(e) => setH(Math.min(20, Math.max(1, Number(e.target.value || 1))))}
                  className={inputClass}
                />
              </label>
            </div>
            {error && <div className="text-xs text-red-600">{error}</div>}
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-lg border border-soil-200 px-4 py-2 text-sm text-soil-600 transition-colors hover:bg-soil-50"
              >
                Cancel
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={() => void create()}
              className="rounded-lg bg-terra-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-terra-600"
            >
              Add {w}×{h} bed
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
