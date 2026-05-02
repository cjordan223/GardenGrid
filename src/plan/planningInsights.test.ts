import { describe, expect, it } from 'vitest'
import type { Bed, CatalogCrop, LogEntry, Planting } from '../data/zod'
import { derivePlanningInsights } from './planningInsights'

const bed: Bed = {
  id: 'bed-1',
  gardenId: '11111111-1111-1111-1111-111111111111',
  x: 0,
  y: 0,
  w: 8,
  h: 4,
  title: 'Bed 1',
  updatedAt: '2026-05-01T00:00:00.000Z',
}

function planting(overrides: Partial<Planting>): Planting {
  return {
    id: crypto.randomUUID(),
    bedId: 'bed-1',
    sx: 0,
    sy: 0,
    sourceCropId: null,
    cropName: 'Cherry Tomato',
    plantsPerSq: 1,
    plantDate: '2026-05-14',
    daysToHarvest: 60,
    harvestDuration: 30,
    yieldPerPlant: 0,
    note: '',
    sequenceIndex: 0,
    parentPlantingId: null,
    ...overrides,
  }
}

const asparagusCrop: CatalogCrop = {
  id: 'starter:asparagus',
  source: 'starter',
  name: 'Asparagus',
  plantsPerSq: 1,
  daysToMaturity: 730,
  harvestWindowDays: 60,
  wateringIntervalDays: 2,
  fertilizingIntervalDays: 14,
  lifecycle: 'perennial',
  notes: '',
}

describe('derivePlanningInsights', () => {
  it('flags missing gopher protection and perennial asparagus', () => {
    const insights = derivePlanningInsights({
      beds: [bed],
      plantings: [planting({ cropName: 'Asparagus', sourceCropId: asparagusCrop.id })],
      catalog: [asparagusCrop],
      logsByPlanting: new Map<string, LogEntry[]>(),
      gopherProtectionConfirmed: false,
    })

    expect(insights.warnings.some((warning) => warning.title.includes('Gopher protection'))).toBe(true)
    expect(insights.warnings.some((warning) => warning.title.includes('Asparagus'))).toBe(true)
  })

  it('flags trellised crops that are not on the north edge', () => {
    const insights = derivePlanningInsights({
      beds: [bed],
      plantings: [planting({ cropName: 'Pole Beans', sy: 2 })],
      catalog: [],
      logsByPlanting: new Map<string, LogEntry[]>(),
      gopherProtectionConfirmed: true,
    })

    expect(insights.warnings.some((warning) => warning.title.includes('north edge'))).toBe(true)
  })
})
