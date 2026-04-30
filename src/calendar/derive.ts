import { addDays, differenceInDays, isAfter, isBefore, parseISO } from 'date-fns'
import type { Crop, LogEntry, Planting } from '../db/zod'
import { harvestEndDate, harvestStartDate, plantDateAsDate, toISODate } from '../plan/squareUtils'

export type TaskKind = 'plant' | 'water' | 'fertilize' | 'harvest'

export type Task = {
  /** Synthesized stable id: `${plantingId}:${kind}:${dueOn}`. */
  id: string
  plantingId: string
  bedId: string
  cropName: string
  kind: TaskKind
  dueOn: string
  overdue: boolean
}

type DeriveArgs = {
  plantings: Planting[]
  crops: Crop[]
  logs: LogEntry[]
  /** Inclusive ISO window for emitted tasks. */
  start: string
  end: string
  /** Reference "now" for overdue calculation. Defaults to start. */
  now?: string
}

const SOFT_CAP = 200 // tasks per planting per kind, defensive only

export function deriveTasks(args: DeriveArgs): Task[] {
  const { plantings, crops, logs, start, end, now } = args
  const out: Task[] = []

  const startD = parseISO(start)
  const endD = parseISO(end)
  const nowD = parseISO(now ?? start)
  const cropById = new Map(crops.map((c) => [c.id, c]))
  const cropByName = new Map(crops.map((c) => [c.name.toLowerCase(), c]))
  const logsByPlanting = groupBy(logs, (l) => l.plantingId)

  for (const p of plantings) {
    const pl = logsByPlanting.get(p.id) ?? []
    const planted = pl.some((l) => l.kind === 'planted')
    const harvested = pl.some((l) => l.kind === 'harvested')
    const lastWater = latestLog(pl, 'watered')
    const lastFert = latestLog(pl, 'fertilized')

    const plantDay = plantDateAsDate(p)
    const harvestStart = harvestStartDate(p)
    const harvestEnd = harvestEndDate(p)

    // 1. Plant task (suppressed once you've planted OR already harvested)
    if (!planted && !harvested) {
      pushIfInWindow(out, {
        plantingId: p.id,
        bedId: p.bedId,
        cropName: p.cropName,
        kind: 'plant',
        dueOn: toISODate(plantDay),
        startD,
        endD,
        nowD,
      })
    }

    // 2. Harvest task — single point at harvestStart (the "ready" date)
    if (!harvested) {
      pushIfInWindow(out, {
        plantingId: p.id,
        bedId: p.bedId,
        cropName: p.cropName,
        kind: 'harvest',
        dueOn: toISODate(harvestStart),
        startD,
        endD,
        nowD,
      })
    }

    if (harvested) continue // recurring tasks stop once you've harvested

    const crop = (p.cropId && cropById.get(p.cropId)) || cropByName.get(p.cropName.toLowerCase())

    // 3. Watering — recurring between plantDate and harvestEnd
    if (crop && crop.wateringIntervalDays > 0) {
      const fromDate = lastWater ? parseISO(lastWater.occurredOn) : plantDay
      emitRecurring(out, {
        planting: p,
        kind: 'water',
        intervalDays: crop.wateringIntervalDays,
        startFrom: fromDate,
        windowEnd: harvestEnd,
        rangeStart: startD,
        rangeEnd: endD,
        nowD,
      })
    }

    // 4. Fertilizing — same pattern, only if interval > 0
    if (crop && crop.fertilizingIntervalDays > 0) {
      const fromDate = lastFert ? parseISO(lastFert.occurredOn) : plantDay
      emitRecurring(out, {
        planting: p,
        kind: 'fertilize',
        intervalDays: crop.fertilizingIntervalDays,
        startFrom: fromDate,
        windowEnd: harvestEnd,
        rangeStart: startD,
        rangeEnd: endD,
        nowD,
      })
    }
  }

  out.sort((a, b) => a.dueOn.localeCompare(b.dueOn))
  return out
}

function pushIfInWindow(
  out: Task[],
  args: {
    plantingId: string
    bedId: string
    cropName: string
    kind: TaskKind
    dueOn: string
    startD: Date
    endD: Date
    nowD: Date
  }
) {
  const due = parseISO(args.dueOn)
  if (isBefore(due, args.startD) || isAfter(due, args.endD)) return
  out.push({
    id: `${args.plantingId}:${args.kind}:${args.dueOn}`,
    plantingId: args.plantingId,
    bedId: args.bedId,
    cropName: args.cropName,
    kind: args.kind,
    dueOn: args.dueOn,
    overdue: isBefore(due, args.nowD),
  })
}

function emitRecurring(
  out: Task[],
  args: {
    planting: Planting
    kind: TaskKind
    intervalDays: number
    startFrom: Date
    windowEnd: Date
    rangeStart: Date
    rangeEnd: Date
    nowD: Date
  }
) {
  let cursor = addDays(args.startFrom, args.intervalDays)
  let safety = 0
  while (
    !isAfter(cursor, args.windowEnd) &&
    !isAfter(cursor, args.rangeEnd) &&
    safety < SOFT_CAP
  ) {
    if (!isBefore(cursor, args.rangeStart) && !isBefore(cursor, plantDateAsDate(args.planting))) {
      out.push({
        id: `${args.planting.id}:${args.kind}:${toISODate(cursor)}`,
        plantingId: args.planting.id,
        bedId: args.planting.bedId,
        cropName: args.planting.cropName,
        kind: args.kind,
        dueOn: toISODate(cursor),
        overdue: isBefore(cursor, args.nowD),
      })
    }
    cursor = addDays(cursor, args.intervalDays)
    safety++
  }
}

function latestLog(logs: LogEntry[], kind: LogEntry['kind']): LogEntry | undefined {
  let latest: LogEntry | undefined
  for (const l of logs) {
    if (l.kind !== kind) continue
    if (!latest || l.occurredOn > latest.occurredOn) latest = l
  }
  return latest
}

function groupBy<T, K>(arr: T[], key: (t: T) => K): Map<K, T[]> {
  const m = new Map<K, T[]>()
  for (const item of arr) {
    const k = key(item)
    const existing = m.get(k)
    if (existing) existing.push(item)
    else m.set(k, [item])
  }
  return m
}

/** Days between today and dueOn (positive = upcoming, negative = overdue). */
export function daysUntil(dueOn: string, now: string): number {
  return differenceInDays(parseISO(dueOn), parseISO(now))
}
