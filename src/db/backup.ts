import { db } from './schema'
import { Backup } from './zod'

export async function exportBackup(): Promise<Backup> {
  const [gardens, beds, plantings, crops, logEntries, settings] = await Promise.all([
    db.gardens.toArray(),
    db.beds.toArray(),
    db.plantings.toArray(),
    db.crops.toArray(),
    db.logEntries.toArray(),
    db.settings.toArray(),
  ])
  return Backup.parse({
    version: 1,
    exportedAt: Date.now(),
    gardens,
    beds,
    plantings,
    crops,
    logEntries,
    settings,
  })
}

export async function importBackup(raw: unknown): Promise<void> {
  const parsed = Backup.parse(raw)
  await db.transaction(
    'rw',
    [db.gardens, db.beds, db.plantings, db.crops, db.logEntries, db.settings],
    async () => {
      await Promise.all([
        db.gardens.clear(),
        db.beds.clear(),
        db.plantings.clear(),
        db.crops.clear(),
        db.logEntries.clear(),
        db.settings.clear(),
      ])
      await db.gardens.bulkPut(parsed.gardens)
      await db.beds.bulkPut(parsed.beds)
      await db.plantings.bulkPut(parsed.plantings)
      await db.crops.bulkPut(parsed.crops)
      await db.logEntries.bulkPut(parsed.logEntries)
      await db.settings.bulkPut(parsed.settings as never)
    }
  )
}

export async function wipeAll(): Promise<void> {
  await db.transaction(
    'rw',
    [db.gardens, db.beds, db.plantings, db.crops, db.logEntries, db.settings],
    async () => {
      await Promise.all([
        db.gardens.clear(),
        db.beds.clear(),
        db.plantings.clear(),
        db.crops.clear(),
        db.logEntries.clear(),
        db.settings.clear(),
      ])
    }
  )
}
