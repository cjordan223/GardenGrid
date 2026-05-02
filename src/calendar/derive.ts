import { addDays, isAfter, isBefore, parseISO } from 'date-fns'
import type { CatalogCrop, LogEntry, Planting } from '../data/zod'
import { harvestEndDate, harvestStartDate, plantDateAsDate, toISODate } from '../plan/squareUtils'

export type TaskKind = 'plant' | 'water' | 'fertilize' | 'harvest'

export type Task = {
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
  crops: CatalogCrop[]
  logs: LogEntry[]
  start: string
  end: string
  now?: string
}

const SOFT_CAP = 200

export function deriveTasks(args: DeriveArgs): Task[] {
  const { plantings, crops, logs, start, end, now } = args
  const out: Task[] = []

  const startDate = parseISO(start)
  const endDate = parseISO(end)
  const nowDate = parseISO(now ?? start)
  const cropById = new Map(crops.map((crop) => [crop.id, crop]))
  const cropByName = new Map(crops.map((crop) => [crop.name.toLowerCase(), crop]))
  const logsByPlanting = groupBy(logs, (log) => log.plantingId)

  for (const planting of plantings) {
    const plantingLogs = logsByPlanting.get(planting.id) ?? []
    const planted = plantingLogs.some((log) => log.kind === 'planted')
    const harvested = plantingLogs.some((log) => log.kind === 'harvested')
    const lastWater = latestLog(plantingLogs, 'watered')
    const lastFertilize = latestLog(plantingLogs, 'fertilized')

    const plantDay = plantDateAsDate(planting)
    const harvestStart = harvestStartDate(planting)
    const harvestEnd = harvestEndDate(planting)

    if (!planted && !harvested) {
      pushIfInWindow(out, {
        plantingId: planting.id,
        bedId: planting.bedId,
        cropName: planting.cropName,
        kind: 'plant',
        dueOn: toISODate(plantDay),
        startDate,
        endDate,
        nowDate,
      })
    }

    if (!harvested) {
      pushIfInWindow(out, {
        plantingId: planting.id,
        bedId: planting.bedId,
        cropName: planting.cropName,
        kind: 'harvest',
        dueOn: toISODate(harvestStart),
        startDate,
        endDate,
        nowDate,
      })
    }

    if (harvested) continue

    const crop =
      (planting.sourceCropId && cropById.get(planting.sourceCropId)) ||
      cropByName.get(planting.cropName.toLowerCase())

    if (crop && crop.wateringIntervalDays > 0) {
      const fromDate = lastWater ? parseISO(lastWater.occurredOn) : plantDay
      emitRecurring(out, {
        planting,
        kind: 'water',
        intervalDays: crop.wateringIntervalDays,
        startFrom: fromDate,
        windowEnd: harvestEnd,
        rangeStart: startDate,
        rangeEnd: endDate,
        nowDate,
      })
    }

    if (crop && crop.fertilizingIntervalDays > 0) {
      const fromDate = lastFertilize ? parseISO(lastFertilize.occurredOn) : plantDay
      emitRecurring(out, {
        planting,
        kind: 'fertilize',
        intervalDays: crop.fertilizingIntervalDays,
        startFrom: fromDate,
        windowEnd: harvestEnd,
        rangeStart: startDate,
        rangeEnd: endDate,
        nowDate,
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
    startDate: Date
    endDate: Date
    nowDate: Date
  }
) {
  const due = parseISO(args.dueOn)
  if (isBefore(due, args.startDate) || isAfter(due, args.endDate)) return
  out.push({
    id: `${args.plantingId}:${args.kind}:${args.dueOn}`,
    plantingId: args.plantingId,
    bedId: args.bedId,
    cropName: args.cropName,
    kind: args.kind,
    dueOn: args.dueOn,
    overdue: isBefore(due, args.nowDate),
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
    nowDate: Date
  }
) {
  let cursor = addDays(args.startFrom, args.intervalDays)
  let safety = 0
  while (!isAfter(cursor, args.windowEnd) && !isAfter(cursor, args.rangeEnd) && safety < SOFT_CAP) {
    if (!isBefore(cursor, args.rangeStart) && !isBefore(cursor, plantDateAsDate(args.planting))) {
      out.push({
        id: `${args.planting.id}:${args.kind}:${toISODate(cursor)}`,
        plantingId: args.planting.id,
        bedId: args.planting.bedId,
        cropName: args.planting.cropName,
        kind: args.kind,
        dueOn: toISODate(cursor),
        overdue: isBefore(cursor, args.nowDate),
      })
    }
    cursor = addDays(cursor, args.intervalDays)
    safety++
  }
}

function latestLog(logs: LogEntry[], kind: LogEntry['kind']): LogEntry | undefined {
  let latest: LogEntry | undefined
  for (const log of logs) {
    if (log.kind !== kind) continue
    if (!latest || log.occurredOn > latest.occurredOn) latest = log
  }
  return latest
}

function groupBy<T, K>(items: T[], key: (value: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>()
  for (const item of items) {
    const nextKey = key(item)
    const existing = map.get(nextKey)
    if (existing) existing.push(item)
    else map.set(nextKey, [item])
  }
  return map
}
