import { describe, expect, it } from 'vitest'
import type { CatalogCrop, LogEntry, Planting } from '../data/zod'
import { cropTokenForName, deriveSquareDisplay } from './squareDisplay'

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

const asparagusCrop: CatalogCrop = {
  id: '9a5ab4b8-fec6-4461-963d-fab2ca6a3677',
  source: 'user',
  userId: 'af15fcdf-cf4b-4671-a401-6bcb5ef7d380',
  name: 'Asparagus',
  plantsPerSq: 1,
  daysToMaturity: 730,
  harvestWindowDays: 60,
  wateringIntervalDays: 2,
  fertilizingIntervalDays: 14,
  lifecycle: 'perennial',
  notes: '',
  createdAt: '2026-05-01T00:00:00.000Z',
  updatedAt: '2026-05-01T00:00:00.000Z',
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

function makeLog(overrides: Partial<LogEntry>): LogEntry {
  return {
    id: 'log-1',
    plantingId: 'planting-1',
    kind: 'planted',
    occurredOn: '2026-05-01',
    note: '',
    ...overrides,
  }
}

describe('deriveSquareDisplay', () => {
  it('resolves crop metadata by sourceCropId before falling back to name matching', () => {
    const byId = deriveSquareDisplay({
      plantings: [makePlanting({ cropName: 'Garden Crown', sourceCropId: asparagusCrop.id })],
      catalog: [asparagusCrop, tomatoCrop],
      logsByPlanting: new Map([['planting-1', [makeLog({ kind: 'planted' })]]]),
      now: '2026-05-03',
    })

    expect(byId.info?.secondary).toBe('Perennial')

    const byName = deriveSquareDisplay({
      plantings: [makePlanting({ cropName: 'tOmAtO', sourceCropId: null })],
      catalog: [tomatoCrop],
      logsByPlanting: new Map([['planting-1', [makeLog({ kind: 'planted' })]]]),
      now: '2026-05-03',
    })

    expect(byName.cropToken).toBe('🍅')
    expect(byName.info?.primary).toBe('Water today')
  })

  it('derives watering and fertilizing due dates from logs', () => {
    const display = deriveSquareDisplay({
      plantings: [makePlanting()],
      catalog: [{ ...tomatoCrop, wateringIntervalDays: 3, fertilizingIntervalDays: 7 }],
      logsByPlanting: new Map([
        [
          'planting-1',
          [
            makeLog({ kind: 'planted', occurredOn: '2026-05-01' }),
            makeLog({ id: 'log-2', kind: 'watered', occurredOn: '2026-05-02' }),
          ],
        ],
      ]),
      now: '2026-05-04',
    })

    expect(display.info?.primary).toBe('Water May 5')

    const feedDisplay = deriveSquareDisplay({
      plantings: [makePlanting()],
      catalog: [{ ...tomatoCrop, wateringIntervalDays: 0, fertilizingIntervalDays: 7 }],
      logsByPlanting: new Map([
        [
          'planting-1',
          [
            makeLog({ kind: 'planted', occurredOn: '2026-05-01' }),
            makeLog({ id: 'log-3', kind: 'fertilized', occurredOn: '2026-05-02' }),
          ],
        ],
      ]),
      now: '2026-05-04',
    })

    expect(feedDisplay.info?.primary).toBe('Feed May 9')
  })

  it('prioritizes harvest status over care tasks when harvest is active', () => {
    const display = deriveSquareDisplay({
      plantings: [makePlanting({ plantDate: '2026-03-01', daysToHarvest: 61, harvestDuration: 14 })],
      catalog: [tomatoCrop],
      logsByPlanting: new Map([
        [
          'planting-1',
          [
            makeLog({ kind: 'planted', occurredOn: '2026-03-01' }),
            makeLog({ id: 'log-2', kind: 'watered', occurredOn: '2026-04-29' }),
          ],
        ],
      ]),
      now: '2026-05-01',
    })

    expect(display.info?.primary).toBe('Harvest now')
  })

  it('skips fertilizing status when the crop does not use fertilizer', () => {
    const display = deriveSquareDisplay({
      plantings: [makePlanting()],
      catalog: [{ ...tomatoCrop, wateringIntervalDays: 0, fertilizingIntervalDays: 0 }],
      logsByPlanting: new Map([['planting-1', [makeLog({ kind: 'planted' })]]]),
      now: '2026-05-04',
    })

    expect(display.info?.primary).toBe('Harvest Jul 10')
  })

  it('uses a generic token for freeform crops and advances active planting past harvested entries', () => {
    const display = deriveSquareDisplay({
      plantings: [
        makePlanting({ id: 'planting-1', cropName: 'Radish', daysToHarvest: 25 }),
        makePlanting({ id: 'planting-2', cropName: 'Mystery Green', sequenceIndex: 1, sourceCropId: null }),
      ],
      catalog: [tomatoCrop],
      logsByPlanting: new Map([
        ['planting-1', [makeLog({ kind: 'harvested' })]],
        ['planting-2', [makeLog({ plantingId: 'planting-2', kind: 'planted' })]],
      ]),
      now: '2026-05-03',
    })

    expect(display.cropName).toBe('Mystery Green')
    expect(display.cropToken).toBe('🌱')
    expect(display.queuedCount).toBe(0)
  })
})

describe('cropTokenForName', () => {
  it('falls back to the generic sprout token for unknown names', () => {
    expect(cropTokenForName('Unknown Crop')).toBe('🌱')
  })
})
