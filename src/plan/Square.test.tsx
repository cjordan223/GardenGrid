import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AppDataContextValue } from '../types/test-support'
import type { CatalogCrop, Planting } from '../data/zod'
import { squareKey, usePlanStore } from './planStore'
import { Square } from './Square'

let mockAppData: AppDataContextValue

vi.mock('../data/app-data-context', () => ({
  useAppData: () => mockAppData,
}))

const tomatoCrop: CatalogCrop = {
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

function makePlanting(overrides: Partial<Planting> = {}): Planting {
  return {
    id: 'planting-1',
    bedId: 'bed-1',
    sx: 0,
    sy: 0,
    sourceCropId: null,
    cropName: 'Tomato',
    plantsPerSq: 1,
    plantDate: '2026-05-01',
    daysToHarvest: 70,
    harvestDuration: 30,
    yieldPerPlant: 0,
    note: '',
    sequenceIndex: 0,
    parentPlantingId: null,
    ...overrides,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-05-01T12:00:00.000Z'))

  usePlanStore.setState({
    zoomLevel: 2,
    bedViewMode: 'visual',
    layoutEditMode: false,
    selectedSquares: new Set(),
    selectionAnchor: null,
    dragRect: null,
    clipboardBed: null,
    armedCrop: null,
    contextCell: null,
  })

  mockAppData = {
    loading: false,
    error: null,
    profile: null,
    garden: null,
    beds: [],
    plantings: [],
    logs: [],
    userCrops: [],
    catalog: [tomatoCrop],
    plantingsBySquare: new Map(),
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

afterEach(() => {
  vi.useRealTimers()
})

describe('Square', () => {
  it('renders the visual crop token and queued badge in visual mode', () => {
    mockAppData.plantingsBySquare = new Map([
      [
        squareKey('bed-1', 0, 0),
        [makePlanting(), makePlanting({ id: 'planting-2', cropName: 'Basil', sequenceIndex: 1 })],
      ],
    ])

    render(<Square bedId="bed-1" sx={0} sy={0} cellSize={80} onOpen={() => {}} />)

    expect(screen.getByRole('button')).toHaveTextContent('🍅')
    expect(screen.getByRole('button')).toHaveTextContent('Tomato')
    expect(screen.getByRole('button')).toHaveTextContent('+1')
  })

  it('renders the info status in informational mode', () => {
    usePlanStore.getState().setBedViewMode('info')
    const planting = makePlanting()
    mockAppData.plantingsBySquare = new Map([[squareKey('bed-1', 0, 0), [planting]]])
    mockAppData.logsByPlanting = new Map([
      [
        planting.id,
        [
          { id: 'log-1', plantingId: planting.id, kind: 'planted', occurredOn: '2026-05-01', note: '' },
          { id: 'log-2', plantingId: planting.id, kind: 'watered', occurredOn: '2026-05-01', note: '' },
        ],
      ],
    ])

    render(<Square bedId="bed-1" sx={0} sy={0} cellSize={80} onOpen={() => {}} />)

    expect(screen.getByRole('button')).toHaveTextContent('Water May 3')
    expect(screen.getByRole('button')).toHaveTextContent('Tomato')
  })

  it('keeps empty squares clickable in either mode', () => {
    usePlanStore.getState().setBedViewMode('info')
    const onOpen = vi.fn()

    render(<Square bedId="bed-1" sx={1} sy={1} cellSize={80} onOpen={onOpen} />)
    fireEvent.click(screen.getByRole('button'))

    expect(onOpen).toHaveBeenCalledWith(1, 1)
  })
})
