import { addDays, parseISO, format } from 'date-fns'
import type { Planting } from '../data/zod'

export function plantDateAsDate(p: Pick<Planting, 'plantDate'>): Date {
  return parseISO(p.plantDate)
}

/** End of harvest window: plantDate + daysToHarvest + harvestDuration. */
export function harvestEndDate(p: Planting): Date {
  return addDays(plantDateAsDate(p), p.daysToHarvest + p.harvestDuration)
}

/** Start of harvest: plantDate + daysToHarvest. */
export function harvestStartDate(p: Planting): Date {
  return addDays(plantDateAsDate(p), p.daysToHarvest)
}

export function toISODate(d: Date): string {
  return format(d, 'yyyy-MM-dd')
}

export function todayISO(): string {
  return toISODate(new Date())
}
