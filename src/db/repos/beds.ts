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
  delete: async (id: string) => {
    // Cascade: drop the bed, its plantings, and any log entries on those plantings.
    await db.transaction('rw', [db.beds, db.plantings, db.logEntries], async () => {
      const plantingIds = (await db.plantings
        .where('bedId')
        .equals(id)
        .primaryKeys()) as string[]
      if (plantingIds.length > 0) {
        const logIds = await db.logEntries
          .where('plantingId')
          .anyOf(plantingIds)
          .primaryKeys()
        if (logIds.length) await db.logEntries.bulkDelete(logIds)
        await db.plantings.bulkDelete(plantingIds)
      }
      await db.beds.delete(id)
    })
  },
}
