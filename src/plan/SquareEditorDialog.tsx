import { useState } from 'react'
import { useAppData } from '../data/app-data-context'
import type { CatalogCrop, LogEntry, Planting } from '../data/zod'
import { Planting as PlantingSchema } from '../data/zod'
import { newId } from '../lib/id'
import { squareKey } from './planStore'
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
  if (!target) return null

  return <Body key={squareKey(target.bedId, target.sx, target.sy)} target={target} onClose={onClose} />
}

function Body({ target, onClose }: { target: NonNullable<Target>; onClose: () => void }) {
  const { deletePlanting, plantingsBySquare, savePlanting } = useAppData()
  const plantings = plantingsBySquare.get(squareKey(target.bedId, target.sx, target.sy)) ?? []
  const startedEmpty = plantings.length === 0
  const [pickingNew, setPickingNew] = useState(() => startedEmpty)

  const seq = plantings.length
  const prev = plantings[seq - 1]
  const defaultPlantDate = prev ? toISODate(harvestEndDate(prev)) : todayISO()

  async function commitNew(crop: CatalogCrop | null, freeformName?: string) {
    const name = (crop?.name ?? freeformName ?? '').trim()
    if (!name) return
    if (seq >= MAX_PLANTINGS) return
    const planting = PlantingSchema.parse({
      id: newId(),
      bedId: target.bedId,
      sx: target.sx,
      sy: target.sy,
      sourceCropId: crop?.source === 'user' ? crop.id : null,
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
    await savePlanting(planting)
    setPickingNew(false)
  }

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-leaf-800">
            Square ({target.sx + 1}, {target.sy + 1})
          </h3>
          <p className="mt-0.5 text-sm text-stone-500">
            Up to {MAX_PLANTINGS} plantings in sequence. Each plant date defaults to when the previous harvest window ends.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-md border border-stone-300 px-3 py-1.5 text-sm hover:bg-stone-50"
        >
          Summary
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {plantings.map((planting) => (
          <PlantingRow key={planting.id} planting={planting} onDelete={() => void deletePlanting(planting.id)} />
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
        {seq >= MAX_PLANTINGS && <span className="text-xs text-stone-400">Max {MAX_PLANTINGS} plantings reached.</span>}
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
  const { addLog, deleteLog, logsByPlanting, savePlanting } = useAppData()
  const [draft, setDraft] = useState<Planting>(planting)
  const logs = logsByPlanting.get(planting.id) ?? []
  const planted = logs.some((log) => log.kind === 'planted')
  const harvested = logs.some((log) => log.kind === 'harvested')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')

  function update<K extends keyof Planting>(key: K, value: Planting[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
    setSaveStatus('idle')
  }

  function pickCrop(crop: CatalogCrop) {
    setDraft((current) => ({
      ...current,
      sourceCropId: crop.source === 'user' ? crop.id : null,
      cropName: crop.name,
      plantsPerSq: crop.plantsPerSq,
      daysToHarvest: crop.daysToMaturity,
      harvestDuration: crop.harvestWindowDays,
    }))
    setSaveStatus('idle')
  }

  async function save() {
    setSaveStatus('saving')
    try {
      await savePlanting(draft)
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
    } catch (error) {
      console.error(error)
      setSaveStatus('idle')
    }
  }

  async function toggleLog(kind: LogEntry['kind']) {
    const matching = logs.filter((log) => log.kind === kind)
    if (matching.length > 0) {
      await Promise.all(matching.map((log) => deleteLog(log.id)))
      return
    }
    await addLog({
      id: newId(),
      plantingId: planting.id,
      kind,
      occurredOn: todayISO(),
      note: '',
    })
  }

  const start = harvestStartDate(draft)
  const end = harvestEndDate(draft)

  return (
    <div className="rounded-md border border-leaf-100 bg-leaf-50/40 p-3">
      <div className="flex items-center gap-2 text-xs text-stone-500">
        <span className="rounded bg-leaf-100 px-1.5 py-0.5 font-mono text-leaf-700">#{draft.sequenceIndex + 1}</span>
        <span>
          Harvest window: <strong>{toISODate(start)}</strong> to <strong>{toISODate(end)}</strong>
        </span>
        <button type="button" onClick={onDelete} className="ml-auto text-xs text-red-600 hover:underline">
          delete
        </button>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Field label="Crop" className="col-span-2">
          <CropAutocomplete value={draft.cropName} onChange={(value) => update('cropName', value)} onPickCrop={pickCrop} />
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
        <Field label="Yield / plant">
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
          disabled={saveStatus === 'saving' || saveStatus === 'saved'}
          className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
            saveStatus === 'saved' ? 'bg-green-600 text-white' : 'bg-stone-800 text-white hover:bg-stone-700'
          }`}
        >
          {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Save'}
        </button>
        <button
          type="button"
          onClick={() => void toggleLog('planted')}
          className={`rounded-md border px-2.5 py-1 ${
            planted ? 'border-leaf-400 bg-leaf-100 text-leaf-800' : 'border-stone-300 text-stone-600'
          }`}
        >
          {planted ? 'Planted' : 'Mark planted'}
        </button>
        <button
          type="button"
          onClick={() => void toggleLog('harvested')}
          className={`rounded-md border px-2.5 py-1 ${
            harvested ? 'border-amber-400 bg-amber-100 text-amber-800' : 'border-stone-300 text-stone-600'
          }`}
        >
          {harvested ? 'Harvested' : 'Mark harvested'}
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
