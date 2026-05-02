import starterCrops from './starterCrops.json'
import { StarterCrop } from './zod'

function starterId(name: string) {
  return `starter:${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
}

export const STARTER_CROPS = (starterCrops as Array<Omit<StarterCrop, 'id' | 'source'>>)
  .map((crop) =>
    StarterCrop.parse({
      ...crop,
      id: starterId(crop.name),
      source: 'starter',
    })
  )
  .sort((a, b) => a.name.localeCompare(b.name))
