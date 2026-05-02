import { describe, expect, it } from 'vitest'
import { buildGardenHelperSystemPrompt } from './gardenHelperContext'
import type { Bed, CatalogCrop, LogEntry, Planting } from '../data/zod'

const bed: Bed = {
  id: '11111111-1111-4111-8111-111111111111',
  gardenId: '22222222-2222-4222-8222-222222222222',
  x: 0,
  y: 0,
  w: 4,
  h: 8,
  title: 'North Bed',
  updatedAt: '2026-05-01T00:00:00.000Z',
}

const crop: CatalogCrop = {
  id: 'starter-kale',
  source: 'starter',
  name: 'Lacinato Kale',
  plantsPerSq: 1,
  daysToMaturity: 60,
  harvestWindowDays: 30,
  wateringIntervalDays: 3,
  fertilizingIntervalDays: 21,
  lifecycle: 'annual',
  notes: '',
}

const planting: Planting = {
  id: '33333333-3333-4333-8333-333333333333',
  bedId: bed.id,
  sx: 0,
  sy: 0,
  sourceCropId: null,
  cropName: 'Lacinato Kale',
  plantsPerSq: 1,
  plantDate: '2026-04-15',
  daysToHarvest: 60,
  harvestDuration: 30,
  yieldPerPlant: 0,
  note: '',
  sequenceIndex: 0,
  parentPlantingId: null,
}

describe('buildGardenHelperSystemPrompt', () => {
  it('includes Halcyon guidance, totals, and active bed context', () => {
    const prompt = buildGardenHelperSystemPrompt({
      beds: [bed],
      plantings: [planting],
      catalog: [crop],
      logsByPlanting: new Map<string, LogEntry[]>(),
      gopherProtectionConfirmed: false,
    })

    expect(prompt).toContain('Halcyon Road corridor near Arroyo Grande Village')
    expect(prompt).toContain('32 total squares')
    expect(prompt).toContain('Gopher protection confirmed: no')
    expect(prompt).toContain('North Bed: 4x8')
    expect(prompt).toContain('r1c1 Lacinato Kale (planted 2026-04-15)')
  })
})
