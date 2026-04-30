import { describe, expect, it } from 'vitest'
import { deriveTasks } from './derive'
import type { Crop, LogEntry, Planting } from '../db/zod'

const TODAY = '2026-05-01'

function planting(over: Partial<Planting> = {}): Planting {
  return {
    id: 'p1',
    bedId: 'b1',
    sx: 0,
    sy: 0,
    cropId: 'c-tomato',
    cropName: 'Tomato',
    plantsPerSq: 1,
    plantDate: TODAY,
    daysToHarvest: 70,
    harvestDuration: 30,
    yieldPerPlant: 0,
    note: '',
    sequenceIndex: 0,
    parentPlantingId: null,
    ...over,
  }
}

function tomato(over: Partial<Crop> = {}): Crop {
  return {
    id: 'c-tomato',
    name: 'Tomato',
    plantsPerSq: 1,
    daysToMaturity: 70,
    harvestWindowDays: 30,
    wateringIntervalDays: 2,
    fertilizingIntervalDays: 14,
    lifecycle: 'annual',
    notes: '',
    source: 'starter',
    ...over,
  }
}

function log(over: Partial<LogEntry> = {}): LogEntry {
  return {
    id: 'l-' + Math.random().toString(36).slice(2),
    plantingId: 'p1',
    kind: 'planted',
    occurredOn: TODAY,
    note: '',
    ...over,
  }
}

const W = (days: number = 14) => ({ start: TODAY, end: addDaysISO(TODAY, days), now: TODAY })

function addDaysISO(iso: string, days: number) {
  const d = new Date(iso)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

describe('deriveTasks', () => {
  it('emits plant + harvest for a fresh annual planting (no recurring crop info)', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [],
      logs: [],
      ...W(120),
    })
    const kinds = tasks.map((t) => t.kind).sort()
    expect(kinds).toEqual(['harvest', 'plant'])
  })

  it('emits plant + watering tasks every interval', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato({ wateringIntervalDays: 2, fertilizingIntervalDays: 0 })],
      logs: [],
      ...W(10),
    })
    const water = tasks.filter((t) => t.kind === 'water').map((t) => t.dueOn)
    expect(water).toEqual([
      addDaysISO(TODAY, 2),
      addDaysISO(TODAY, 4),
      addDaysISO(TODAY, 6),
      addDaysISO(TODAY, 8),
      addDaysISO(TODAY, 10),
    ])
  })

  it('suppresses plant task once a planted log exists', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato()],
      logs: [log({ kind: 'planted', occurredOn: TODAY })],
      ...W(120),
    })
    expect(tasks.find((t) => t.kind === 'plant')).toBeUndefined()
    expect(tasks.find((t) => t.kind === 'harvest')).toBeDefined()
  })

  it('suppresses everything once harvested', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato()],
      logs: [log({ kind: 'harvested', occurredOn: TODAY })],
      ...W(120),
    })
    expect(tasks).toHaveLength(0)
  })

  it('latest watered log advances next-due forward', () => {
    const tasks = deriveTasks({
      plantings: [planting({ plantDate: addDaysISO(TODAY, -10) })],
      crops: [tomato({ wateringIntervalDays: 3, fertilizingIntervalDays: 0 })],
      logs: [log({ kind: 'watered', occurredOn: TODAY })],
      ...W(8),
    })
    const water = tasks.filter((t) => t.kind === 'water').map((t) => t.dueOn)
    expect(water[0]).toBe(addDaysISO(TODAY, 3))
  })

  it('fertilizing interval=0 suppresses fertilize tasks', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato({ fertilizingIntervalDays: 0 })],
      logs: [],
      ...W(60),
    })
    expect(tasks.find((t) => t.kind === 'fertilize')).toBeUndefined()
  })

  it('does not emit recurring tasks before plant date', () => {
    const tasks = deriveTasks({
      plantings: [planting({ plantDate: addDaysISO(TODAY, 5) })],
      crops: [tomato({ wateringIntervalDays: 1, fertilizingIntervalDays: 0 })],
      logs: [],
      ...W(20),
    })
    const water = tasks.filter((t) => t.kind === 'water')
    expect(water.every((t) => t.dueOn >= addDaysISO(TODAY, 5))).toBe(true)
  })

  it('does not emit recurring tasks after harvest end', () => {
    const tasks = deriveTasks({
      plantings: [planting({ plantDate: TODAY, daysToHarvest: 5, harvestDuration: 0 })],
      crops: [tomato({ wateringIntervalDays: 1, fertilizingIntervalDays: 0 })],
      logs: [],
      ...W(30),
    })
    const water = tasks.filter((t) => t.kind === 'water').map((t) => t.dueOn)
    expect(water.every((d) => d <= addDaysISO(TODAY, 5))).toBe(true)
  })

  it('emits independent task streams per planting (replant queue)', () => {
    const p1 = planting({ id: 'p1', plantDate: TODAY, daysToHarvest: 30, harvestDuration: 7 })
    const p2 = planting({
      id: 'p2',
      plantDate: addDaysISO(TODAY, 38),
      daysToHarvest: 30,
      harvestDuration: 7,
      sequenceIndex: 1,
      parentPlantingId: 'p1',
    })
    const tasks = deriveTasks({
      plantings: [p1, p2],
      crops: [tomato({ wateringIntervalDays: 7, fertilizingIntervalDays: 0 })],
      logs: [],
      start: TODAY,
      end: addDaysISO(TODAY, 90),
      now: TODAY,
    })
    const byPlanting = new Map<string, number>()
    for (const t of tasks) {
      byPlanting.set(t.plantingId, (byPlanting.get(t.plantingId) ?? 0) + 1)
    }
    expect(byPlanting.get('p1')).toBeGreaterThan(0)
    expect(byPlanting.get('p2')).toBeGreaterThan(0)
  })

  it('matches crops by name when cropId is null', () => {
    const tasks = deriveTasks({
      plantings: [planting({ cropId: null })],
      crops: [tomato({ wateringIntervalDays: 5, fertilizingIntervalDays: 0 })],
      logs: [],
      ...W(20),
    })
    expect(tasks.some((t) => t.kind === 'water')).toBe(true)
  })

  it('marks past dates as overdue', () => {
    const tasks = deriveTasks({
      plantings: [planting({ plantDate: addDaysISO(TODAY, -3) })],
      crops: [tomato({ wateringIntervalDays: 0, fertilizingIntervalDays: 0 })],
      logs: [],
      start: addDaysISO(TODAY, -10),
      end: addDaysISO(TODAY, 90),
      now: TODAY,
    })
    const plant = tasks.find((t) => t.kind === 'plant')
    expect(plant?.overdue).toBe(true)
  })

  it('respects window range for plant task', () => {
    const tasks = deriveTasks({
      plantings: [planting({ plantDate: addDaysISO(TODAY, 30) })],
      crops: [tomato()],
      logs: [],
      start: TODAY,
      end: addDaysISO(TODAY, 7),
      now: TODAY,
    })
    expect(tasks.find((t) => t.kind === 'plant')).toBeUndefined()
  })

  it('output is sorted by dueOn', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato({ wateringIntervalDays: 1, fertilizingIntervalDays: 5 })],
      logs: [],
      ...W(20),
    })
    for (let i = 1; i < tasks.length; i++) {
      expect(tasks[i - 1].dueOn <= tasks[i].dueOn).toBe(true)
    }
  })
})
