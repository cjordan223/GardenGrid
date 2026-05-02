import { addDays, differenceInCalendarDays, format, isAfter, isBefore, parseISO } from 'date-fns'
import type { CatalogCrop, LogEntry, LogKind, Planting } from '../data/zod'
import { harvestEndDate, harvestStartDate, plantDateAsDate, todayISO } from './squareUtils'

export type SquareTone = 'default' | 'accent' | 'ready' | 'care'

export type SquareDisplay = {
  activePlanting: Planting | null
  cropName: string | null
  cropToken: string
  queuedCount: number
  info: {
    primary: string
    secondary: string | null
    tone: SquareTone
  } | null
}

export function deriveSquareDisplay(args: {
  plantings: Planting[]
  catalog: CatalogCrop[]
  logsByPlanting: Map<string, LogEntry[]>
  now?: string
}): SquareDisplay {
  const activeIndex = findActivePlantingIndex(args.plantings, args.logsByPlanting)
  const activePlanting = activeIndex >= 0 ? args.plantings[activeIndex] : null
  if (!activePlanting) {
    return {
      activePlanting: null,
      cropName: null,
      cropToken: '·',
      queuedCount: 0,
      info: null,
    }
  }

  const crop = resolveCrop(activePlanting, args.catalog)
  const logs = args.logsByPlanting.get(activePlanting.id) ?? []
  const now = parseISO(args.now ?? todayISO())

  return {
    activePlanting,
    cropName: activePlanting.cropName,
    cropToken: cropTokenForName(activePlanting.cropName),
    queuedCount: Math.max(0, args.plantings.length - activeIndex - 1),
    info: deriveSquareInfo(activePlanting, crop, logs, now),
  }
}

function deriveSquareInfo(
  planting: Planting,
  crop: CatalogCrop | null,
  logs: LogEntry[],
  now: Date
): SquareDisplay['info'] {
  const planted = hasLog(logs, 'planted')
  const harvested = hasLog(logs, 'harvested')
  const plantDate = plantDateAsDate(planting)
  const harvestStart = harvestStartDate(planting)
  const harvestEnd = harvestEndDate(planting)

  if (!planted && !harvested) {
    const primary = isBefore(now, plantDate) ? `Plant ${formatShort(plantDate)}` : 'Plant today'
    return {
      primary,
      secondary: planting.plantsPerSq > 1 ? `${planting.plantsPerSq}/sq` : crop?.lifecycle === 'perennial' ? 'Perennial' : null,
      tone: 'accent',
    }
  }

  if (!harvested) {
    if (!isBefore(now, harvestStart)) {
      return {
        primary: 'Harvest now',
        secondary: harvestEnd >= now ? `${formatShort(harvestEnd)} ends` : 'Window passed',
        tone: 'ready',
      }
    }
    const daysUntilHarvest = differenceInCalendarDays(harvestStart, now)
    if (daysUntilHarvest <= 3) {
      return {
        primary: 'Harvest soon',
        secondary: formatShort(harvestStart),
        tone: 'ready',
      }
    }
  }

  const latestWater = latestLog(logs, 'watered')
  const waterDue = crop?.wateringIntervalDays
    ? addDays(latestWater ? parseISO(latestWater.occurredOn) : plantDate, crop.wateringIntervalDays)
    : null
  if (waterDue && !harvested) {
    return {
      primary: isAfter(now, waterDue) || differenceInCalendarDays(waterDue, now) === 0 ? 'Water today' : `Water ${formatShort(waterDue)}`,
      secondary: secondaryLabel(planting, crop),
      tone: 'care',
    }
  }

  const latestFertilize = latestLog(logs, 'fertilized')
  const fertilizeDue = crop?.fertilizingIntervalDays
    ? addDays(latestFertilize ? parseISO(latestFertilize.occurredOn) : plantDate, crop.fertilizingIntervalDays)
    : null
  if (fertilizeDue && !harvested) {
    return {
      primary:
        isAfter(now, fertilizeDue) || differenceInCalendarDays(fertilizeDue, now) === 0
          ? 'Fertilize today'
          : `Feed ${formatShort(fertilizeDue)}`,
      secondary: secondaryLabel(planting, crop),
      tone: 'care',
    }
  }

  return {
    primary: `Harvest ${formatShort(harvestStart)}`,
    secondary: secondaryLabel(planting, crop),
    tone: 'default',
  }
}

function findActivePlantingIndex(plantings: Planting[], logsByPlanting: Map<string, LogEntry[]>): number {
  if (plantings.length === 0) return -1
  const nextActiveIndex = plantings.findIndex((planting) => !hasLog(logsByPlanting.get(planting.id) ?? [], 'harvested'))
  return nextActiveIndex >= 0 ? nextActiveIndex : plantings.length - 1
}

function resolveCrop(planting: Planting, catalog: CatalogCrop[]) {
  if (planting.sourceCropId) {
    const byId = catalog.find((crop) => crop.id === planting.sourceCropId)
    if (byId) return byId
  }
  const normalized = normalizeName(planting.cropName)
  return catalog.find((crop) => normalizeName(crop.name) === normalized) ?? null
}

function latestLog(logs: LogEntry[], kind: LogKind) {
  let latest: LogEntry | null = null
  for (const log of logs) {
    if (log.kind !== kind) continue
    if (!latest || log.occurredOn > latest.occurredOn) latest = log
  }
  return latest
}

function hasLog(logs: LogEntry[], kind: LogKind) {
  return logs.some((log) => log.kind === kind)
}

function secondaryLabel(planting: Planting, crop: CatalogCrop | null) {
  if (crop?.lifecycle === 'perennial') return 'Perennial'
  if (planting.plantsPerSq > 1) return `${planting.plantsPerSq}/sq`
  if (planting.harvestDuration > 0) return `${planting.harvestDuration}d window`
  return null
}

function formatShort(date: Date) {
  return format(date, 'MMM d')
}

function normalizeName(value: string) {
  return value.trim().toLowerCase()
}

export function cropTokenForName(name: string) {
  const normalized = normalizeName(name)

  if (normalized.includes('tomato')) return '🍅'
  if (normalized.includes('pepper') || normalized.includes('chili')) return '🫑'
  if (normalized.includes('eggplant')) return '🍆'
  if (normalized.includes('cucumber')) return '🥒'
  if (normalized.includes('zucchini') || normalized.includes('squash')) return '🎃'
  if (normalized.includes('watermelon') || normalized.includes('cantaloupe') || normalized.includes('melon')) return '🍈'
  if (normalized.includes('lettuce') || normalized.includes('cabbage')) return '🥬'
  if (normalized.includes('spinach') || normalized.includes('kale') || normalized.includes('arugula') || normalized.includes('chard')) return '🌿'
  if (normalized.includes('broccoli')) return '🥦'
  if (normalized.includes('cauliflower')) return '🥦'
  if (normalized.includes('brussels')) return '🥬'
  if (normalized.includes('kohlrabi')) return '🥬'
  if (normalized.includes('bean') || normalized.includes('pea')) return '🫛'
  if (normalized.includes('beet')) return '🫜'
  if (normalized.includes('carrot') || normalized.includes('radish') || normalized.includes('turnip')) return '🥕'
  if (normalized.includes('onion') || normalized.includes('scallion') || normalized.includes('leek') || normalized.includes('garlic')) return '🧅'
  if (normalized.includes('corn')) return '🌽'
  if (normalized.includes('strawberry')) return '🍓'
  if (normalized.includes('basil') || normalized.includes('cilantro') || normalized.includes('parsley') || normalized.includes('dill')) return '🌿'
  if (normalized.includes('mint') || normalized.includes('oregano') || normalized.includes('thyme') || normalized.includes('rosemary') || normalized.includes('sage') || normalized.includes('chive')) return '🌱'
  if (normalized.includes('asparagus')) return '🌾'
  if (normalized.includes('rhubarb')) return '🌺'
  if (normalized.includes('marigold')) return '🌼'
  return '🌱'
}
