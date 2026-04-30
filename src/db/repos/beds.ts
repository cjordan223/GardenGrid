import { db } from '../schema'
import { Bed } from '../zod'

export const bedsRepo = {
  byGarden: (gardenId: string) => db.beds.where('gardenId').equals(gardenId).toArray(),
  get: (id: string) => db.beds.get(id),
  put: async (b: Bed) => {
    const parsed = Bed.parse({ ...b, updatedAt: Date.now() })
    await db.beds.put(parsed)
    return parsed
  },
  delete: (id: string) => db.beds.delete(id),
}
