import { render, screen, fireEvent, act } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { gardensRepo } from '../db/repos/gardens'
import { bedsRepo } from '../db/repos/beds'
import { plantingsRepo } from '../db/repos/plantings'
import { wipeAll } from '../db/backup'
import { newId } from '../lib/id'
import { SquareEditorDialog } from './SquareEditorDialog'
import { db } from '../db/schema'

afterEach(async () => {
  await wipeAll()
})

async function seedSquareWithPlanting() {
  const garden = await gardensRepo.ensureDefault()
  const bed = await bedsRepo.put({
    id: newId(),
    gardenId: garden.id,
    x: 0,
    y: 0,
    w: 4,
    h: 4,
    title: '',
    updatedAt: 0,
  })
  const planting = await plantingsRepo.put({
    id: newId(),
    bedId: bed.id,
    sx: 0,
    sy: 0,
    cropId: null,
    cropName: 'Tomato',
    plantsPerSq: 1,
    plantDate: '2026-04-30',
    daysToHarvest: 70,
    harvestDuration: 30,
    yieldPerPlant: 0,
    note: '',
    sequenceIndex: 0,
    parentPlantingId: null,
  })
  return { bed, planting }
}

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await new Promise((r) => setTimeout(r, 0))
  })
}

describe('SquareEditorDialog — plant date editing', () => {
  it('preserves the user-edited plant date across live-query re-emits', async () => {
    const { bed } = await seedSquareWithPlanting()
    const target = { bedId: bed.id, sx: 0, sy: 0 }

    render(<SquareEditorDialog target={target} onClose={() => {}} />)
    await flushMicrotasks()

    const dateInput = (await screen.findByDisplayValue('2026-04-30')) as HTMLInputElement

    fireEvent.change(dateInput, { target: { value: '2026-05-14' } })
    expect(dateInput.value).toBe('2026-05-14')

    // Force a live-query re-emit on an unrelated table — this is the kind
    // of event that used to clobber the in-flight edit.
    await db.logEntries.add({
      id: newId(),
      plantingId: 'unrelated',
      kind: 'note',
      occurredOn: '2026-04-30',
      note: 'unrelated tickle',
    })
    await flushMicrotasks()

    expect(dateInput.value).toBe('2026-05-14')

    // Same again with a planting-table tickle (live query for THIS dialog
    // re-runs). Edit must still survive until the user explicitly saves.
    await db.plantings.update(bed.id /* harmless, no row matches */, {})
    await flushMicrotasks()

    expect(dateInput.value).toBe('2026-05-14')
  })

  it('saves the edited date to IndexedDB when Save is clicked', async () => {
    const { bed, planting } = await seedSquareWithPlanting()
    const target = { bedId: bed.id, sx: 0, sy: 0 }

    render(<SquareEditorDialog target={target} onClose={() => {}} />)
    await flushMicrotasks()

    const dateInput = (await screen.findByDisplayValue('2026-04-30')) as HTMLInputElement
    fireEvent.change(dateInput, { target: { value: '2026-05-14' } })
    expect(dateInput.value).toBe('2026-05-14')

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await flushMicrotasks()

    const fresh = await db.plantings.get(planting.id)
    expect(fresh?.plantDate).toBe('2026-05-14')
  })

  it('round trips: edit date, Save, close dialog, reopen — new date is shown', async () => {
    const { bed } = await seedSquareWithPlanting()
    const target = { bedId: bed.id, sx: 0, sy: 0 }

    function Harness({ open }: { open: boolean }) {
      return <SquareEditorDialog target={open ? target : null} onClose={() => {}} />
    }

    const { rerender, unmount } = render(<Harness open={true} />)
    await flushMicrotasks()

    let dateInput = (await screen.findByDisplayValue('2026-04-30')) as HTMLInputElement
    fireEvent.change(dateInput, { target: { value: '2026-05-14' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await flushMicrotasks()

    // Close
    rerender(<Harness open={false} />)
    await flushMicrotasks()

    // Reopen
    rerender(<Harness open={true} />)
    await flushMicrotasks()

    dateInput = (await screen.findByDisplayValue('2026-05-14')) as HTMLInputElement
    expect(dateInput.value).toBe('2026-05-14')

    // Final source-of-truth check
    const stored = (await db.plantings.where('bedId').equals(bed.id).first())?.plantDate
    expect(stored).toBe('2026-05-14')

    unmount()
  })

  it('does not revert on rapid sequential edits + Save (no race)', async () => {
    const { bed } = await seedSquareWithPlanting()
    const target = { bedId: bed.id, sx: 0, sy: 0 }

    render(<SquareEditorDialog target={target} onClose={() => {}} />)
    await flushMicrotasks()

    const dateInput = (await screen.findByDisplayValue('2026-04-30')) as HTMLInputElement

    // Fire several rapid changes to simulate clicking around the picker
    fireEvent.change(dateInput, { target: { value: '2026-05-01' } })
    fireEvent.change(dateInput, { target: { value: '2026-05-07' } })
    fireEvent.change(dateInput, { target: { value: '2026-05-14' } })
    expect(dateInput.value).toBe('2026-05-14')

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await flushMicrotasks()

    const stored = (await db.plantings.where('bedId').equals(bed.id).first())?.plantDate
    expect(stored).toBe('2026-05-14')
  })
})
