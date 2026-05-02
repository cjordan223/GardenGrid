import { describe, expect, it } from 'vitest'
import { deriveTasks } from './derive'
import type { CatalogCrop, LogEntry, Planting, StarterCrop } from '../data/zod'

const TODAY = '2026-05-01'

function planting(overrides: Partial<Planting> = {}): Planting {
  return {
    id: 'p1',
    bedId: 'b1',
    sx: 0,
    sy: 0,
    sourceCropId: 'c-tomato',
    cropName: 'Tomato',
    plantsPerSq: 1,
    plantDate: TODAY,
    daysToHarvest: 70,
    harvestDuration: 30,
    yieldPerPlant: 0,
    note: '',
    sequenceIndex: 0,
    parentPlantingId: null,
    ...overrides,
  }
}

function tomato(overrides: Partial<StarterCrop> = {}): CatalogCrop {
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
    ...overrides,
  }
}

function log(overrides: Partial<LogEntry> = {}): LogEntry {
  return {
    id: 'l-' + Math.random().toString(36).slice(2),
    plantingId: 'p1',
    kind: 'planted',
    occurredOn: TODAY,
    note: '',
    ...overrides,
  }
}

const windowArgs = (days: number = 14) => ({ start: TODAY, end: addDaysISO(TODAY, days), now: TODAY })

function addDaysISO(iso: string, days: number) {
  const date = new Date(iso)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

describe('deriveTasks', () => {
  it('emits plant + harvest for a fresh annual planting (no recurring crop info)', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [],
      logs: [],
      ...windowArgs(120),
    })
    const kinds = tasks.map((task) => task.kind).sort()
    expect(kinds).toEqual(['harvest', 'plant'])
  })

  it('emits plant + watering tasks every interval', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato({ wateringIntervalDays: 2, fertilizingIntervalDays: 0 })],
      logs: [],
      ...windowArgs(10),
    })
    const water = tasks.filter((task) => task.kind === 'water').map((task) => task.dueOn)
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
      ...windowArgs(120),
    })
    expect(tasks.find((task) => task.kind === 'plant')).toBeUndefined()
    expect(tasks.find((task) => task.kind === 'harvest')).toBeDefined()
  })

  it('suppresses everything once harvested', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato()],
      logs: [log({ kind: 'harvested', occurredOn: TODAY })],
      ...windowArgs(120),
    })
    expect(tasks).toHaveLength(0)
  })

  it('latest watered log advances next-due forward', () => {
    const tasks = deriveTasks({
      plantings: [planting({ plantDate: addDaysISO(TODAY, -10) })],
      crops: [tomato({ wateringIntervalDays: 3, fertilizingIntervalDays: 0 })],
      logs: [log({ kind: 'watered', occurredOn: TODAY })],
      ...windowArgs(8),
    })
    const water = tasks.filter((task) => task.kind === 'water').map((task) => task.dueOn)
    expect(water[0]).toBe(addDaysISO(TODAY, 3))
  })

  it('fertilizing interval=0 suppresses fertilize tasks', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato({ fertilizingIntervalDays: 0 })],
      logs: [],
      ...windowArgs(60),
    })
    expect(tasks.find((task) => task.kind === 'fertilize')).toBeUndefined()
  })

  it('does not emit recurring tasks before plant date', () => {
    const tasks = deriveTasks({
      plantings: [planting({ plantDate: addDaysISO(TODAY, 5) })],
      crops: [tomato({ wateringIntervalDays: 1, fertilizingIntervalDays: 0 })],
      logs: [],
      ...windowArgs(20),
    })
    const water = tasks.filter((task) => task.kind === 'water')
    expect(water.every((task) => task.dueOn >= addDaysISO(TODAY, 5))).toBe(true)
  })

  it('does not emit recurring tasks after harvest end', () => {
    const tasks = deriveTasks({
      plantings: [planting({ plantDate: TODAY, daysToHarvest: 5, harvestDuration: 0 })],
      crops: [tomato({ wateringIntervalDays: 1, fertilizingIntervalDays: 0 })],
      logs: [],
      ...windowArgs(30),
    })
    const water = tasks.filter((task) => task.kind === 'water').map((task) => task.dueOn)
    expect(water.every((dueOn) => dueOn <= addDaysISO(TODAY, 5))).toBe(true)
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
    for (const task of tasks) {
      byPlanting.set(task.plantingId, (byPlanting.get(task.plantingId) ?? 0) + 1)
    }
    expect(byPlanting.get('p1')).toBeGreaterThan(0)
    expect(byPlanting.get('p2')).toBeGreaterThan(0)
  })

  it('matches crops by name when sourceCropId is null', () => {
    const tasks = deriveTasks({
      plantings: [planting({ sourceCropId: null })],
      crops: [tomato({ wateringIntervalDays: 5, fertilizingIntervalDays: 0 })],
      logs: [],
      ...windowArgs(20),
    })
    expect(tasks.some((task) => task.kind === 'water')).toBe(true)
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
    const plantTask = tasks.find((task) => task.kind === 'plant')
    expect(plantTask?.overdue).toBe(true)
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
    expect(tasks.find((task) => task.kind === 'plant')).toBeUndefined()
  })

  it('output is sorted by dueOn', () => {
    const tasks = deriveTasks({
      plantings: [planting()],
      crops: [tomato({ wateringIntervalDays: 1, fertilizingIntervalDays: 5 })],
      logs: [],
      ...windowArgs(20),
    })
    for (let index = 1; index < tasks.length; index++) {
      expect(tasks[index - 1].dueOn <= tasks[index].dueOn).toBe(true)
    }
  })
})
