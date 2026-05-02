import { Planting } from '../data/zod'
import type { CatalogCrop } from '../data/zod'
import { newId } from '../lib/id'
import { squareKey } from './planStore'
import { harvestEndDate, toISODate, todayISO } from './squareUtils'

const MAX_PLANTINGS = 3

export async function plantCropInSquare(
  plantingsBySquare: Map<string, Planting[]>,
  savePlanting: (planting: Planting) => Promise<void>,
  bedId: string,
  sx: number,
  sy: number,
  crop: CatalogCrop
): Promise<boolean> {
  const existing = plantingsBySquare.get(squareKey(bedId, sx, sy)) ?? []
  if (existing.length >= MAX_PLANTINGS) return false

  const prev = existing[existing.length - 1]
  const plantDate = prev ? toISODate(harvestEndDate(prev)) : todayISO()
  const planting = Planting.parse({
    id: newId(),
    bedId,
    sx,
    sy,
    sourceCropId: crop.source === 'user' ? crop.id : null,
    cropName: crop.name,
    plantsPerSq: crop.plantsPerSq,
    plantDate,
    daysToHarvest: crop.daysToMaturity,
    harvestDuration: crop.harvestWindowDays,
    yieldPerPlant: 0,
    note: '',
    sequenceIndex: existing.length,
    parentPlantingId: prev?.id ?? null,
  })
  await savePlanting(planting)
  return true
}

export async function plantCropInMany(
  plantingsBySquare: Map<string, Planting[]>,
  savePlanting: (planting: Planting) => Promise<void>,
  squares: Array<{ bedId: string; sx: number; sy: number }>,
  crop: CatalogCrop
): Promise<number> {
  let created = 0
  for (const square of squares) {
    if (
      await plantCropInSquare(
        plantingsBySquare,
        savePlanting,
        square.bedId,
        square.sx,
        square.sy,
        crop
      )
    ) {
      created++
    }
  }
  return created
}
