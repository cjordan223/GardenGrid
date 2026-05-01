import * as Dialog from '@radix-ui/react-dialog'
import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { plantingsRepo } from '../db/repos/plantings'
import { logsRepo } from '../db/repos/logs'
import type { Crop, LogEntry, Planting } from '../db/zod'
import { Planting as PlantingSchema } from '../db/zod'
import { newId } from '../lib/id'
import { CropAutocomplete } from './CropAutocomplete'
import { CatalogPicker } from './CatalogPicker'
import { harvestEndDate, harvestStartDate, toISODate, todayISO } from './squareUtils'

const MAX_PLANTINGS = 3

type Target = { bedId: string; sx: number; sy: number } | null

type Props = {
  target: Target
  onClose: () => void
}

export function SquareEditorDialog({ target, onClose }: Props) {
  const open = target !== null
  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(640px,92vw)] max-h-[88vh] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-lg bg-white p-5 shadow-xl">
          {target && <Body target={target} onClose={onClose} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Body({ target, onClose }: { target: NonNullable<Target>; onClose: () => void }) {
  const plantings = useLiveQuery(
    () => plantingsRepo.bySquare(target.bedId, target.sx, target.sy),
    [target.bedId, target.sx, target.sy]
  )

  // Inline "add planting" picker state — we don't persist a placeholder row.
  const [pickingNew, setPickingNew] = useState(false)

  const startedEmpty = plantings?.length === 0

  // Auto-open the picker the first time someone opens an empty square.
  useEffect(() => {
    if (startedEmpty && !pickingNew) setPickingNew(true)
  }, [startedEmpty, pickingNew])

  const seq = plantings?.length ?? 0
  const prev = plantings?.[seq - 1]
  const defaultPlantDate = prev ? toISODate(harvestEndDate(prev)) : todayISO()

  async function commitNew(crop: Crop | null, freeformName?: string) {
    const name = (crop?.name ?? freeformName ?? '').trim()
    if (!name) return
    if (seq >= MAX_PLANTINGS) return
    const p = PlantingSchema.parse({
      id: newId(),
      bedId: target.bedId,
      sx: target.sx,
      sy: target.sy,
      cropId: crop?.id ?? null,
      cropName: name,
      plantsPerSq: crop?.plantsPerSq ?? 1,
      plantDate: defaultPlantDate,
      daysToHarvest: crop?.daysToMaturity ?? 60,
      harvestDuration: crop?.harvestWindowDays ?? 14,
      yieldPerPlant: 0,
      note: '',
      sequenceIndex: seq,
      parentPlantingId: prev?.id ?? null,
    })
    await plantingsRepo.put(p)
    setPickingNew(false)
    if (startedEmpty) onClose()
  }

  async function deletePlanting(id: string) {
    await plantingsRepo.delete(id)
  }

  return (
    <>
      <Dialog.Title className="text-lg font-semibold text-leaf-800">
        Square ({target.sx + 1}, {target.sy + 1})
      </Dialog.Title>
      <Dialog.Description className="mt-0.5 text-sm text-stone-500">
        Up to {MAX_PLANTINGS} plantings in sequence. Each one's plant date defaults to when the
        previous one's harvest window ends.
      </Dialog.Description>

      <div className="mt-4 space-y-3">
        {(plantings ?? []).map((p) => (
          <PlantingRow key={p.id} planting={p} onDelete={() => void deletePlanting(p.id)} />
        ))}

        {pickingNew && seq < MAX_PLANTINGS && (
          <CatalogPicker
            title={seq === 0 ? 'Pick a crop to plant' : `Replant after ${prev?.cropName ?? ''}`}
            onPick={(crop, freeform) => void commitNew(crop, freeform)}
            onCancel={() => {
              setPickingNew(false)
              if (startedEmpty) onClose()
            }}
          />
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        {!pickingNew && seq < MAX_PLANTINGS && (
          <button
            type="button"
            onClick={() => setPickingNew(true)}
            className="rounded-md bg-leaf-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-leaf-700"
          >
            {seq === 0 ? 'Add planting' : 'Replant'}
          </button>
        )}
        {seq >= MAX_PLANTINGS && (
          <span className="text-xs text-stone-400">Max {MAX_PLANTINGS} plantings reached.</span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded-md border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-50"
        >
          Done
        </button>
      </div>
    </>
  )
}

function PlantingRow({
  planting,
  onDelete,
}: {
  planting: Planting
  onDelete: () => void
}) {
  // Local edit buffer. Seeded once on mount; do NOT auto-sync from the
  // `planting` prop on subsequent renders or unsaved edits get clobbered
  // every time the live query re-emits (the prop is a fresh object even
  // when its data is unchanged). Save commits the draft. The PlantingRow
  // has `key={p.id}` upstream, so switching to a different planting
  // remounts the row and re-seeds the buffer correctly.
  const [draft, setDraft] = useState<Planting>(planting)

  const logs = useLiveQuery(() => logsRepo.byPlanting(planting.id), [planting.id])
  const planted = logs?.some((l) => l.kind === 'planted')
  const harvested = logs?.some((l) => l.kind === 'harvested')

  function update<K extends keyof Planting>(key: K, value: Planting[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
  }

  async function save() {
    try {
      await plantingsRepo.put(draft)
    } catch (e) {
      console.error(e)
    }
  }

  function pickCrop(c: Crop) {
    setDraft((d) => ({
      ...d,
      cropId: c.id,
      cropName: c.name,
      plantsPerSq: c.plantsPerSq,
      daysToHarvest: c.daysToMaturity,
      harvestDuration: c.harvestWindowDays,
    }))
  }

  async function addLog(kind: LogEntry['kind']) {
    await logsRepo.add({
      id: newId(),
      plantingId: planting.id,
      kind,
      occurredOn: todayISO(),
      note: '',
    })
  }

  async function clearLogs(kind: LogEntry['kind']) {
    const matching = (logs ?? []).filter((l) => l.kind === kind)
    await Promise.all(matching.map((l) => logsRepo.delete(l.id)))
  }

  const start = harvestStartDate(draft)
  const end = harvestEndDate(draft)

  return (
    <div className="rounded-md border border-leaf-100 bg-leaf-50/40 p-3">
      <div className="flex items-center gap-2 text-xs text-stone-500">
        <span className="rounded bg-leaf-100 px-1.5 py-0.5 font-mono text-leaf-700">
          #{draft.sequenceIndex + 1}
        </span>
        <span>
          Harvest window: <strong>{toISODate(start)}</strong> → <strong>{toISODate(end)}</strong>
        </span>
        <button
          type="button"
          onClick={onDelete}
          className="ml-auto text-xs text-red-600 hover:underline"
        >
          delete
        </button>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Field label="Crop" className="col-span-2">
          <CropAutocomplete
            value={draft.cropName}
            onChange={(v) => update('cropName', v)}
            onPickCrop={pickCrop}
          />
        </Field>
        <Field label="Plants / sq">
          <input
            type="number"
            min={1}
            max={36}
            value={draft.plantsPerSq}
            onChange={(e) => update('plantsPerSq', Math.max(1, Number(e.target.value || 1)))}
            className="w-full rounded border border-stone-300 px-2 py-1.5"
          />
        </Field>
        <Field label="Plant date">
          <input
            type="date"
            value={draft.plantDate}
            onChange={(e) => update('plantDate', e.target.value)}
            className="w-full rounded border border-stone-300 px-2 py-1.5"
          />
        </Field>
        <Field label="Days to harvest">
          <input
            type="number"
            min={1}
            value={draft.daysToHarvest}
            onChange={(e) => update('daysToHarvest', Math.max(1, Number(e.target.value || 1)))}
            className="w-full rounded border border-stone-300 px-2 py-1.5"
          />
        </Field>
        <Field label="Harvest window (days)">
          <input
            type="number"
            min={0}
            value={draft.harvestDuration}
            onChange={(e) => update('harvestDuration', Math.max(0, Number(e.target.value || 0)))}
            className="w-full rounded border border-stone-300 px-2 py-1.5"
          />
        </Field>
        <Field label="Yield / plant" className="col-span-1">
          <input
            type="number"
            min={0}
            step={0.1}
            value={draft.yieldPerPlant}
            onChange={(e) => update('yieldPerPlant', Math.max(0, Number(e.target.value || 0)))}
            className="w-full rounded border border-stone-300 px-2 py-1.5"
          />
        </Field>
        <Field label="Note" className="col-span-2 sm:col-span-3">
          <input
            type="text"
            value={draft.note}
            onChange={(e) => update('note', e.target.value)}
            className="w-full rounded border border-stone-300 px-2 py-1.5"
          />
        </Field>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={save}
          className="rounded-md bg-stone-800 px-2.5 py-1 font-medium text-white hover:bg-stone-700"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => (planted ? clearLogs('planted') : addLog('planted'))}
          className={`rounded-md border px-2.5 py-1 ${
            planted ? 'border-leaf-400 bg-leaf-100 text-leaf-800' : 'border-stone-300 text-stone-600'
          }`}
        >
          {planted ? '✓ Planted' : 'Mark planted'}
        </button>
        <button
          type="button"
          onClick={() => (harvested ? clearLogs('harvested') : addLog('harvested'))}
          className={`rounded-md border px-2.5 py-1 ${
            harvested
              ? 'border-amber-400 bg-amber-100 text-amber-800'
              : 'border-stone-300 text-stone-600'
          }`}
        >
          {harvested ? '✓ Harvested' : 'Mark harvested'}
        </button>
      </div>
    </div>
  )
}

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <label className={`flex flex-col gap-1 ${className ?? ''}`}>
      <span className="text-xs uppercase tracking-wide text-stone-500">{label}</span>
      {children}
    </label>
  )
}
