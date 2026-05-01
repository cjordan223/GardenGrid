import { db } from './schema'

/**
 * Sweep IndexedDB for plantings whose `bedId` no longer points at a real
 * bed, and log entries whose `plantingId` no longer points at a real
 * planting. Both can accumulate from older app versions where deletes did
 * not cascade. Idempotent and cheap; safe to run on every app boot.
 *
 * Returns counts so callers can log if they want.
 */
export async function cleanupOrphans(): Promise<{
  plantings: number
  logs: number
}> {
  return db.transaction(
    'rw',
    [db.beds, db.plantings, db.logEntries],
    async () => {
      const beds = await db.beds.toArray()
      const bedIds = new Set(beds.map((b) => b.id))

      const allPlantings = await db.plantings.toArray()
      const orphanPlantings = allPlantings.filter((p) => !bedIds.has(p.bedId))
      if (orphanPlantings.length > 0) {
        await db.plantings.bulkDelete(orphanPlantings.map((p) => p.id))
      }

      const livePlantingIds = new Set(
        allPlantings.filter((p) => bedIds.has(p.bedId)).map((p) => p.id)
      )
      const allLogs = await db.logEntries.toArray()
      const orphanLogs = allLogs.filter((l) => !livePlantingIds.has(l.plantingId))
      if (orphanLogs.length > 0) {
        await db.logEntries.bulkDelete(orphanLogs.map((l) => l.id))
      }

      return { plantings: orphanPlantings.length, logs: orphanLogs.length }
    }
  )
}
