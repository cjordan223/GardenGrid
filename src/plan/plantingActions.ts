import { Planting } from '../db/zod'
import type { Crop } from '../db/zod'
import { plantingsRepo } from '../db/repos/plantings'
import { newId } from '../lib/id'
import { todayISO, harvestEndDate, toISODate } from './squareUtils'

const MAX_PLANTINGS = 3

/**
 * Place a crop into one square. Adds to the replant queue if the square
 * already has plantings (up to MAX_PLANTINGS); subsequent plantings start
 * when the previous one's harvest window ends.
 *
 * Returns true if a planting was created, false if the square was full.
 */
export async function plantCropInSquare(
  bedId: string,
  sx: number,
  sy: number,
  crop: Crop
): Promise<boolean> {
  const existing = await plantingsRepo.bySquare(bedId, sx, sy)
  if (existing.length >= MAX_PLANTINGS) return false

  const prev = existing[existing.length - 1]
  const plantDate = prev ? toISODate(harvestEndDate(prev)) : todayISO()
  const planting = Planting.parse({
    id: newId(),
    bedId,
    sx,
    sy,
    cropId: crop.id,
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
  await plantingsRepo.put(planting)
  return true
}

/**
 * Plant the same crop into many squares. Skips squares that are full.
 * Returns the count of plantings actually created.
 */
export async function plantCropInMany(
  squares: Array<{ bedId: string; sx: number; sy: number }>,
  crop: Crop
): Promise<number> {
  let created = 0
  for (const s of squares) {
    if (await plantCropInSquare(s.bedId, s.sx, s.sy, crop)) created++
  }
  return created
}
