import type { Bed, CatalogCrop, LogEntry, Planting } from '../data/zod'
import { derivePlanningInsights } from '../plan/planningInsights'

type ContextArgs = {
  beds: Bed[]
  plantings: Planting[]
  catalog: CatalogCrop[]
  logsByPlanting: Map<string, LogEntry[]>
  gopherProtectionConfirmed: boolean
}

const HALCYON_REFERENCE = [
  'Location reference: Halcyon Road corridor near Arroyo Grande Village on the California Central Coast.',
  'Climate reference: marine influence, June Gloom, slower heat accumulation, and mild cold-sink behavior matter more than inland heat assumptions.',
  'Soil reference: loam soils still benefit from deep soaking, mulch, and steady organic matter instead of shallow daily watering.',
  'Risk reference: gophers are a foundational constraint, north-edge trellises preserve light, and tomatoes, beans, cucumbers, squash, peas, and strawberries need airflow because fog and mildew pressure are real.',
  'Planning reference: this garden should be treated as a sustenance-oriented square foot garden with nutrient-dense greens, roots and alliums, practical herbs, productive fruiting crops, some succession space, and only a modest experiment quota.',
  'Nutrient reference: Swiss chard 89.27, beet greens 87.08, and Lacinato kale 49.07 were called out as CDC-backed nutrient-dense priorities.',
  'Rotation reference: asparagus, strawberries, thyme, chives, oregano, rosemary, and sorrel should be treated as tighter perennial commitments rather than casual annual squares.',
  'Crop-priority reference: keep tomatoes limited to a small number of productive trellised squares instead of overcommitting warm-season space.',
]

export function buildGardenHelperSystemPrompt(args: ContextArgs) {
  const insights = derivePlanningInsights(args)
  const gardenState = buildGardenStateSnapshot(args, insights)

  return [
    'You are the Garden Grid helper for a single-user square foot garden planner.',
    'Your job is to give practical, concise advice grounded in the provided site reference and the current garden state.',
    'Prioritize sustenance, climate fit, spacing, succession, airflow, and realistic Central Coast performance.',
    'Do not invent crops, bed sizes, or conditions that are not present in the supplied context.',
    'If the answer depends on missing information, say what is missing and make the smallest reasonable assumption.',
    '',
    'Site reference:',
    ...HALCYON_REFERENCE.map((line) => `- ${line}`),
    '',
    'Current garden state:',
    gardenState,
  ].join('\n')
}

export function buildGardenStateSnapshot(args: ContextArgs, insights = derivePlanningInsights(args)) {
  const activeBySquare = buildActiveSquareMap(args.plantings, args.logsByPlanting)
  const activePlantings = Array.from(activeBySquare.values())
  const bedNames = new Map(args.beds.map((bed, index) => [bed.id, bed.title.trim() || `Bed ${index + 1}`]))
  const bedLines = args.beds
    .slice()
    .sort((a, b) => (bedNames.get(a.id) ?? '').localeCompare(bedNames.get(b.id) ?? ''))
    .map((bed) => {
      const bedPlantings = activePlantings
        .filter((planting) => planting.bedId === bed.id)
        .sort((a, b) => a.sy - b.sy || a.sx - b.sx)

      const occupiedSquares = bedPlantings.length
      const openSquares = Math.max(0, bed.w * bed.h - occupiedSquares)
      const plantingSummary =
        bedPlantings.length > 0
          ? bedPlantings
              .map(
                (planting) =>
                  `r${planting.sy + 1}c${planting.sx + 1} ${planting.cropName} (planted ${planting.plantDate})`
              )
              .join('; ')
          : 'empty'

      return `${bedNames.get(bed.id)}: ${bed.w}x${bed.h}, ${bed.w * bed.h} squares, ${occupiedSquares} planted, ${openSquares} open. ${plantingSummary}`
    })

  const warningLines =
    insights.warnings.length > 0
      ? insights.warnings.map((warning) => `- ${warning.title}: ${warning.body}`)
      : ['- No active planning warnings.']

  const nextCropLines =
    insights.nextCrops.length > 0
      ? insights.nextCrops.map((group) => `- ${group.label}: ${group.crops.join(', ')}`)
      : ['- No category shortfalls are currently flagged.']

  return [
    `Baseline: ${insights.baselineLabel}.`,
    `Totals: ${insights.totalSquares} total squares, ${insights.plantedSquares} planted, ${insights.openSquares} open.`,
    `Gopher protection confirmed: ${args.gopherProtectionConfirmed ? 'yes' : 'no'}.`,
    '',
    'Planning warnings:',
    ...warningLines,
    '',
    'Suggested next crops by category:',
    ...nextCropLines,
    '',
    'Beds:',
    ...bedLines.map((line) => `- ${line}`),
  ].join('\n')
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

function squareId(bedId: string, sx: number, sy: number) {
  return `${bedId}:${sx}:${sy}`
}

function hasLog(logs: LogEntry[], kind: LogEntry['kind']) {
  return logs.some((log) => log.kind === kind)
}
