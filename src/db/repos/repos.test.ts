import { afterEach, describe, expect, it } from 'vitest'
import { db } from '../schema'
import { gardensRepo } from './gardens'
import { bedsRepo } from './beds'
import { plantingsRepo } from './plantings'
import { cropsRepo } from './crops'
import { logsRepo } from './logs'
import { exportBackup, importBackup, wipeAll } from '../backup'
import { newId } from '../../lib/id'

afterEach(async () => {
  await wipeAll()
})

describe('repos', () => {
  it('ensures a default garden exists', async () => {
    const g = await gardensRepo.ensureDefault()
    expect(g.name).toBe('My Garden')
    expect(g.zoomLevel).toBe(2)
    const again = await gardensRepo.ensureDefault()
    expect(again.id).toBe(g.id)
  })

  it('writes and reads a bed + planting + log', async () => {
    const g = await gardensRepo.ensureDefault()
    const bed = await bedsRepo.put({
      id: newId(),
      gardenId: g.id,
      x: 0,
      y: 0,
      w: 4,
      h: 4,
      title: 'North bed',
      updatedAt: 0,
    })
    const planting = await plantingsRepo.put({
      id: newId(),
      bedId: bed.id,
      sx: 1,
      sy: 1,
      cropId: null,
      cropName: 'Tomato',
      plantsPerSq: 1,
      plantDate: '2026-05-01',
      daysToHarvest: 70,
      harvestDuration: 30,
      yieldPerPlant: 2,
      note: '',
      sequenceIndex: 0,
      parentPlantingId: null,
    })
    const log = await logsRepo.add({
      id: newId(),
      plantingId: planting.id,
      kind: 'planted',
      occurredOn: '2026-05-02',
      note: '',
    })

    expect((await bedsRepo.byGarden(g.id)).length).toBe(1)
    expect((await plantingsRepo.bySquare(bed.id, 1, 1)).length).toBe(1)
    expect((await logsRepo.byPlanting(planting.id))[0].id).toBe(log.id)
  })

  it('round-trips through export/import', async () => {
    const g = await gardensRepo.ensureDefault()
    await bedsRepo.put({
      id: newId(),
      gardenId: g.id,
      x: 0, y: 0, w: 4, h: 4, title: 'A',
      updatedAt: 0,
    })
    await cropsRepo.put({
      id: newId(),
      name: 'Carrot',
      plantsPerSq: 16,
      daysToMaturity: 70,
      harvestWindowDays: 21,
      wateringIntervalDays: 2,
      fertilizingIntervalDays: 0,
      lifecycle: 'annual',
      notes: '',
      source: 'starter',
    })
    const backup = await exportBackup()
    expect(backup.beds.length).toBe(1)
    expect(backup.crops.length).toBe(1)

    await wipeAll()
    expect(await db.beds.count()).toBe(0)

    await importBackup(backup)
    expect(await db.beds.count()).toBe(1)
    expect(await db.crops.count()).toBe(1)
  })

  it('rejects malformed backup', async () => {
    await expect(importBackup({ version: 99 } as unknown)).rejects.toThrow()
  })
})
