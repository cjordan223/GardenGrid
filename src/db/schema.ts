import Dexie, { type Table } from 'dexie'
import type { Bed, Crop, Garden, LogEntry, Planting, SettingsRow } from './zod'

export class SfgDB extends Dexie {
  gardens!: Table<Garden, string>
  beds!: Table<Bed, string>
  plantings!: Table<Planting, string>
  crops!: Table<Crop, string>
  logEntries!: Table<LogEntry, string>
  settings!: Table<SettingsRow, string>

  constructor() {
    super('sfgPlanner')
    this.version(1).stores({
      gardens: 'id, updatedAt',
      beds: 'id, gardenId, updatedAt',
      plantings: 'id, bedId, [bedId+sx+sy], plantDate, sequenceIndex',
      crops: 'id, &name, source',
      logEntries: 'id, plantingId, [plantingId+kind], occurredOn',
      settings: 'key',
    })
  }
}

export const db = new SfgDB()
