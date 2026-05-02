import type { Bed, CatalogCrop, LogEntry, Planting } from '../data/zod'

export type PlanningCategoryKey =
  | 'greens'
  | 'rootsAlliums'
  | 'fruitingTrellised'
  | 'herbs'
  | 'strawberriesSmallFruit'
  | 'experiments'
  | 'openSuccession'

export type PlanningWarning = {
  tone: 'danger' | 'caution' | 'note'
  title: string
  body: string
}

export type PlanningCategorySummary = {
  key: PlanningCategoryKey
  label: string
  target: string
  current: number
  deltaLabel: string
  suggestions: string[]
}

export type PlanningInsights = {
  baselineLabel: '64-square baseline' | '32-square baseline'
  totalSquares: number
  plantedSquares: number
  openSquares: number
  categories: PlanningCategorySummary[]
  warnings: PlanningWarning[]
  nextCrops: Array<{ label: string; crops: string[] }>
}

const CATEGORY_LABELS: Record<PlanningCategoryKey, string> = {
  greens: 'Nutrient-dense greens',
  rootsAlliums: 'Roots and alliums',
  fruitingTrellised: 'Fruiting / trellised',
  herbs: 'Herbs',
  strawberriesSmallFruit: 'Strawberries / small fruit',
  experiments: 'Experiments / delight',
  openSuccession: 'Open / succession',
}

const TARGETS_64: Record<PlanningCategoryKey, [number, number]> = {
  greens: [14, 16],
  rootsAlliums: [12, 14],
  fruitingTrellised: [12, 14],
  herbs: [6, 8],
  strawberriesSmallFruit: [4, 8],
  experiments: [4, 8],
  openSuccession: [4, 6],
}

const TARGETS_32: Record<PlanningCategoryKey, [number, number]> = {
  greens: [8, 8],
  rootsAlliums: [8, 8],
  fruitingTrellised: [8, 8],
  herbs: [2, 3],
  strawberriesSmallFruit: [2, 3],
  experiments: [2, 4],
  openSuccession: [1, 2],
}

const CATEGORY_SUGGESTIONS: Record<PlanningCategoryKey, string[]> = {
  greens: ['Swiss Chard', 'Lacinato Kale', 'Arugula', 'Leaf Lettuce'],
  rootsAlliums: ['Beets', 'Carrots', 'Scallions', 'Green Garlic'],
  fruitingTrellised: ['Cherry Tomato', 'Pole Beans', 'Shishito Pepper', 'Cucumber'],
  herbs: ['Basil', 'Parsley', 'Chives', 'Cilantro'],
  strawberriesSmallFruit: ['Strawberry', 'Alpine Strawberry'],
  experiments: ['Sorrel', 'Nasturtium', 'Calendula', 'Ground Cherry'],
  openSuccession: ['Lettuce', 'Radish', 'Cilantro', 'Bush Beans'],
}

export function derivePlanningInsights(args: {
  beds: Bed[]
  plantings: Planting[]
  catalog: CatalogCrop[]
  logsByPlanting: Map<string, LogEntry[]>
  gopherProtectionConfirmed: boolean
}): PlanningInsights {
  const totalSquares = args.beds.reduce((sum, bed) => sum + bed.w * bed.h, 0)
  const baseline = totalSquares >= 48 ? TARGETS_64 : TARGETS_32
  const baselineLabel = totalSquares >= 48 ? '64-square baseline' : '32-square baseline'

  const bedById = new Map(args.beds.map((bed) => [bed.id, bed]))
  const squareMap = buildActiveSquareMap(args.plantings, args.logsByPlanting)
  const activePlantings = Array.from(squareMap.values())
  const plantedSquares = activePlantings.length
  const openSquares = Math.max(0, totalSquares - plantedSquares)

  const categoryCounts: Record<PlanningCategoryKey, number> = {
    greens: 0,
    rootsAlliums: 0,
    fruitingTrellised: 0,
    herbs: 0,
    strawberriesSmallFruit: 0,
    experiments: 0,
    openSuccession: openSquares,
  }

  const perennialNames = new Set<string>()
  const trellisOffNorth: string[] = []
  let fungalClusterPairs = 0

  const seenCluster = new Set<string>()

  for (const planting of activePlantings) {
    const crop = resolveCrop(planting, args.catalog)
    const category = classifyCrop(planting.cropName)
    categoryCounts[category] += 1

    if (crop?.lifecycle === 'perennial') perennialNames.add(planting.cropName)

    const bed = bedById.get(planting.bedId)
    if (bed && requiresNorthTrellis(planting.cropName) && planting.sy !== 0) {
      trellisOffNorth.push(`${planting.cropName} in ${bed.title || 'untitled bed'} at row ${planting.sy + 1}`)
    }

    if (hasFungalRisk(planting.cropName)) {
      for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
        const neighbor = squareMap.get(squareId(planting.bedId, planting.sx + dx, planting.sy + dy))
        if (!neighbor || !hasFungalRisk(neighbor.cropName)) continue
        const pairKey = [planting.id, neighbor.id].sort().join(':')
        if (seenCluster.has(pairKey)) continue
        seenCluster.add(pairKey)
        fungalClusterPairs += 1
      }
    }
  }

  const categories: PlanningCategorySummary[] = (Object.keys(baseline) as PlanningCategoryKey[]).map((key) => {
    const [min, max] = baseline[key]
    const current = categoryCounts[key]
    const deltaLabel =
      current < min ? `${min - current} below target` : current > max ? `${current - max} above target` : 'On target'

    return {
      key,
      label: CATEGORY_LABELS[key],
      target: min === max ? `${min}` : `${min}-${max}`,
      current,
      deltaLabel,
      suggestions: CATEGORY_SUGGESTIONS[key],
    }
  })

  const warnings: PlanningWarning[] = []

  if (!args.gopherProtectionConfirmed) {
    warnings.push({
      tone: 'danger',
      title: 'Gopher protection not confirmed',
      body: 'For this Halcyon corridor baseline, beds are not considered fully viable until 1/2-inch hardware cloth or equivalent exclusion is confirmed beneath the growing zone.',
    })
  }

  if (totalSquares !== 64) {
    warnings.push({
      tone: 'note',
      title: `Baseline mismatch: ${totalSquares} squares`,
      body: totalSquares >= 48
        ? 'The current plan is close to the 64-square baseline, but category targets assume a full 64-square layout.'
        : 'The current plan is below the 64-square baseline, so the smaller planning ranges are being used instead.',
    })
  }

  if (trellisOffNorth.length > 0) {
    warnings.push({
      tone: 'caution',
      title: 'Some trellised crops are not on the north edge',
      body: `Move or re-plan these crops to reduce shading: ${trellisOffNorth.slice(0, 4).join('; ')}${trellisOffNorth.length > 4 ? '…' : ''}`,
    })
  }

  if (fungalClusterPairs >= 2) {
    warnings.push({
      tone: 'caution',
      title: 'Humidity-sensitive crops are clustered',
      body: `${fungalClusterPairs} neighboring fungal-risk pairings were found. In May through July, spread tomatoes, beans, cucumbers, squash, peas, and strawberries to preserve airflow.`,
    })
  }

  if (perennialNames.size > 0) {
    warnings.push({
      tone: 'note',
      title: 'Perennial squares are locked more tightly',
      body: `Perennial crops detected: ${Array.from(perennialNames).sort().join(', ')}. These should be treated as longer-term commitments rather than normal annual rotation squares.`,
    })
  }

  if (Array.from(perennialNames).some((name) => normalizeName(name).includes('asparagus'))) {
    warnings.push({
      tone: 'caution',
      title: 'Asparagus should be treated as a dedicated perennial commitment',
      body: 'Asparagus occupies space for years and is better planned like a permanent crop than a rotating annual square.',
    })
  }

  const nextCrops = categories
    .filter((category) => {
      const [min] = baseline[category.key]
      return category.current < min && category.key !== 'openSuccession'
    })
    .slice(0, 3)
    .map((category) => ({
      label: category.label,
      crops: category.suggestions,
    }))

  return {
    baselineLabel,
    totalSquares,
    plantedSquares,
    openSquares,
    categories,
    warnings,
    nextCrops,
  }
}

function buildActiveSquareMap(plantings: Planting[], logsByPlanting: Map<string, LogEntry[]>) {
  const bySquare = new Map<string, Planting[]>()

  for (const planting of plantings) {
    const key = squareId(planting.bedId, planting.sx, planting.sy)
    const list = bySquare.get(key) ?? []
    list.push(planting)
    bySquare.set(key, list)
  }

  const active = new Map<string, Planting>()
  for (const [key, list] of bySquare.entries()) {
    list.sort((a, b) => a.sequenceIndex - b.sequenceIndex)
    const current = list.find((planting) => !hasLog(logsByPlanting.get(planting.id) ?? [], 'harvested')) ?? list.at(-1)
    if (current) active.set(key, current)
  }
  return active
}

function resolveCrop(planting: Planting, catalog: CatalogCrop[]) {
  if (planting.sourceCropId) {
    const byId = catalog.find((crop) => crop.id === planting.sourceCropId)
    if (byId) return byId
  }
  const normalized = normalizeName(planting.cropName)
  return catalog.find((crop) => normalizeName(crop.name) === normalized) ?? null
}

function classifyCrop(name: string): PlanningCategoryKey {
  const normalized = normalizeName(name)

  if (matches(normalized, ['strawberry', 'alpine strawberry'])) return 'strawberriesSmallFruit'
  if (matches(normalized, ['basil', 'parsley', 'cilantro', 'chive', 'dill', 'oregano', 'thyme', 'rosemary', 'sage', 'mint'])) return 'herbs'
  if (matches(normalized, ['ground cherry', 'sorrel', 'nasturtium', 'calendula', 'borage', 'edible flower', 'cucamelon'])) return 'experiments'
  if (matches(normalized, ['carrot', 'beet', 'scallion', 'onion', 'garlic', 'leek', 'radish', 'turnip', 'potato'])) return 'rootsAlliums'
  if (matches(normalized, ['chard', 'kale', 'collard', 'arugula', 'cress', 'lettuce', 'spinach'])) return 'greens'
  if (matches(normalized, ['tomato', 'pepper', 'bean', 'pea', 'cucumber', 'squash', 'eggplant', 'ground cherry', 'cucamelon'])) return 'fruitingTrellised'

  return 'experiments'
}

function requiresNorthTrellis(name: string) {
  return matches(normalizeName(name), ['tomato', 'pole bean', 'snap pea', 'pea', 'cucumber', 'cucamelon'])
}

function hasFungalRisk(name: string) {
  return matches(normalizeName(name), ['tomato', 'bean', 'pea', 'cucumber', 'squash', 'strawberry'])
}

function matches(value: string, needles: string[]) {
  return needles.some((needle) => value.includes(needle))
}

function normalizeName(value: string) {
  return value.trim().toLowerCase()
}

function squareId(bedId: string, sx: number, sy: number) {
  return `${bedId}:${sx}:${sy}`
}

function hasLog(logs: LogEntry[], kind: LogEntry['kind']) {
  return logs.some((log) => log.kind === kind)
}
