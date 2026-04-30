import starterCrops from '../data/starterCrops.json'
import { Crop } from './zod'
import { cropsRepo } from './repos/crops'
import { newId } from '../lib/id'

export async function seedStarterCropsIfEmpty(): Promise<number> {
  const count = await cropsRepo.count()
  if (count > 0) return 0
  const crops = (starterCrops as Array<Omit<Crop, 'id' | 'source'>>).map((c) =>
    Crop.parse({ ...c, id: newId(), source: 'starter' })
  )
  await cropsRepo.bulkPut(crops)
  return crops.length
}
