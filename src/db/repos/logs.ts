import { db } from '../schema'
import { LogEntry } from '../zod'

export const logsRepo = {
  byPlanting: (plantingId: string) => db.logEntries.where('plantingId').equals(plantingId).toArray(),
  inWindow: (startISO: string, endISO: string) =>
    db.logEntries.where('occurredOn').between(startISO, endISO, true, true).toArray(),
  add: async (e: LogEntry) => {
    const parsed = LogEntry.parse(e)
    await db.logEntries.put(parsed)
    return parsed
  },
  delete: (id: string) => db.logEntries.delete(id),
}
