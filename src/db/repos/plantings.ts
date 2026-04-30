import { db } from '../schema'
import { Planting } from '../zod'

export const plantingsRepo = {
  byBed: (bedId: string) => db.plantings.where('bedId').equals(bedId).toArray(),
  bySquare: (bedId: string, sx: number, sy: number) =>
    db.plantings.where('[bedId+sx+sy]').equals([bedId, sx, sy]).sortBy('sequenceIndex'),
  all: () => db.plantings.toArray(),
  put: async (p: Planting) => {
    const parsed = Planting.parse(p)
    await db.plantings.put(parsed)
    return parsed
  },
  delete: (id: string) => db.plantings.delete(id),
  deleteByBed: async (bedId: string) => {
    const ids = await db.plantings.where('bedId').equals(bedId).primaryKeys()
    await db.plantings.bulkDelete(ids)
  },
}
