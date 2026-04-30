import { db } from '../schema'
import { Garden } from '../zod'
import { newId } from '../../lib/id'

export const gardensRepo = {
  list: () => db.gardens.toArray(),
  get: (id: string) => db.gardens.get(id),
  put: async (g: Garden) => {
    const parsed = Garden.parse({ ...g, updatedAt: Date.now() })
    await db.gardens.put(parsed)
    return parsed
  },
  ensureDefault: async (): Promise<Garden> => {
    const existing = await db.gardens.toCollection().first()
    if (existing) return existing
    const g = Garden.parse({
      id: newId(),
      name: 'My Garden',
      zoomLevel: 2,
      updatedAt: Date.now(),
    })
    await db.gardens.put(g)
    return g
  },
}
