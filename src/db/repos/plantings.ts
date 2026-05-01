import { db } from '../schema'
import { Planting } from '../zod'

async function deleteLogsFor(plantingIds: string[]) {
  if (plantingIds.length === 0) return
  const logIds = await db.logEntries
    .where('plantingId')
    .anyOf(plantingIds)
    .primaryKeys()
  if (logIds.length) await db.logEntries.bulkDelete(logIds)
}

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
  delete: async (id: string) => {
    await db.transaction('rw', [db.plantings, db.logEntries], async () => {
      await deleteLogsFor([id])
      await db.plantings.delete(id)
    })
  },
  deleteByBed: async (bedId: string) => {
    await db.transaction('rw', [db.plantings, db.logEntries], async () => {
      const ids = (await db.plantings.where('bedId').equals(bedId).primaryKeys()) as string[]
      await deleteLogsFor(ids)
      await db.plantings.bulkDelete(ids)
    })
  },
}
