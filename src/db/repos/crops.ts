import { db } from '../schema'
import { Crop } from '../zod'

export const cropsRepo = {
  list: () => db.crops.orderBy('name').toArray(),
  get: (id: string) => db.crops.get(id),
  byName: (name: string) => db.crops.where('name').equalsIgnoreCase(name).first(),
  put: async (c: Crop) => {
    const parsed = Crop.parse(c)
    await db.crops.put(parsed)
    return parsed
  },
  delete: (id: string) => db.crops.delete(id),
  count: () => db.crops.count(),
  bulkPut: async (crops: Crop[]) => {
    const parsed = crops.map((c) => Crop.parse(c))
    await db.crops.bulkPut(parsed)
  },
}
