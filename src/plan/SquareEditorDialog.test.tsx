import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AppDataContextValue } from '../types/test-support'
import type { CatalogCrop, Planting } from '../data/zod'
import { squareKey } from './planStore'
import { SquareEditorDialog } from './SquareEditorDialog'

let mockAppData: AppDataContextValue

vi.mock('../data/app-data-context', () => ({
  useAppData: () => mockAppData,
}))

const planting: Planting = {
  id: 'planting-1',
  bedId: 'bed-1',
  sx: 0,
  sy: 0,
  sourceCropId: null,
  cropName: 'Tomato',
  plantsPerSq: 1,
  plantDate: '2026-04-30',
  daysToHarvest: 70,
  harvestDuration: 30,
  yieldPerPlant: 0,
  note: '',
  sequenceIndex: 0,
  parentPlantingId: null,
}

const starterCrop: CatalogCrop = {
  id: 'starter:tomato',
  source: 'starter',
  name: 'Tomato',
  plantsPerSq: 1,
  daysToMaturity: 70,
  harvestWindowDays: 30,
  wateringIntervalDays: 2,
  fertilizingIntervalDays: 14,
  lifecycle: 'annual',
  notes: '',
}

beforeEach(() => {
  mockAppData = {
    loading: false,
    error: null,
    profile: null,
    garden: null,
    beds: [],
    plantings: [planting],
    logs: [],
    userCrops: [],
    catalog: [starterCrop],
    plantingsBySquare: new Map([[squareKey('bed-1', 0, 0), [{ ...planting }]]]),
    logsByPlanting: new Map(),
    refresh: vi.fn(async () => {}),
    saveProfile: vi.fn(async () => {}),
    saveGarden: vi.fn(async () => {}),
    saveBed: vi.fn(async () => {}),
    deleteBed: vi.fn(async () => {}),
    clearBedPlantings: vi.fn(async () => {}),
    savePlanting: vi.fn(async () => {}),
    deletePlanting: vi.fn(async () => {}),
    addLog: vi.fn(async () => {}),
    deleteLog: vi.fn(async () => {}),
    saveUserCrop: vi.fn(async () => {}),
    deleteUserCrop: vi.fn(async () => {}),
  }
})

describe('SquareEditorDialog', () => {
  it('preserves an edited plant date across provider re-renders', async () => {
    const target = { bedId: 'bed-1', sx: 0, sy: 0 }
    const view = render(<SquareEditorDialog target={target} onClose={() => {}} />)

    const dateInput = (await screen.findByDisplayValue('2026-04-30')) as HTMLInputElement
    fireEvent.change(dateInput, { target: { value: '2026-05-14' } })
    expect(dateInput.value).toBe('2026-05-14')

    mockAppData = {
      ...mockAppData,
      logsByPlanting: new Map([
        [
          'planting-1',
          [{ id: 'log-1', plantingId: 'planting-1', kind: 'note', occurredOn: '2026-05-01', note: '' }],
        ],
      ]),
      plantingsBySquare: new Map([[squareKey('bed-1', 0, 0), [{ ...planting }]]]),
    }

    view.rerender(<SquareEditorDialog target={target} onClose={() => {}} />)
    expect((screen.getByDisplayValue('2026-05-14') as HTMLInputElement).value).toBe('2026-05-14')
  })

  it('saves the edited date through the app-data mutation', async () => {
    const target = { bedId: 'bed-1', sx: 0, sy: 0 }
    render(<SquareEditorDialog target={target} onClose={() => {}} />)

    const dateInput = (await screen.findByDisplayValue('2026-04-30')) as HTMLInputElement
    fireEvent.change(dateInput, { target: { value: '2026-05-14' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(mockAppData.savePlanting).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'planting-1', plantDate: '2026-05-14' })
      )
    )
  })
})
