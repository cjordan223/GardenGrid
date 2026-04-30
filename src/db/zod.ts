import { z } from 'zod'

export const Lifecycle = z.enum(['annual', 'perennial'])
export type Lifecycle = z.infer<typeof Lifecycle>

export const LogKind = z.enum(['planted', 'harvested', 'watered', 'fertilized', 'note'])
export type LogKind = z.infer<typeof LogKind>

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD')

export const Garden = z.object({
  id: z.string(),
  name: z.string().min(1),
  zoomLevel: z.number().int().min(0).max(4),
  updatedAt: z.number().int(),
})
export type Garden = z.infer<typeof Garden>

export const Bed = z.object({
  id: z.string(),
  gardenId: z.string(),
  x: z.number().int().min(-1000).max(1000),
  y: z.number().int().min(-1000).max(1000),
  w: z.number().int().min(1).max(20),
  h: z.number().int().min(1).max(20),
  title: z.string().default(''),
  updatedAt: z.number().int(),
})
export type Bed = z.infer<typeof Bed>

export const Crop = z.object({
  id: z.string(),
  name: z.string().min(1),
  plantsPerSq: z.number().int().min(1).max(36),
  daysToMaturity: z.number().int().min(1).max(2000),
  harvestWindowDays: z.number().int().min(0).max(365).default(14),
  wateringIntervalDays: z.number().int().min(0).max(60).default(2),
  fertilizingIntervalDays: z.number().int().min(0).max(365).default(0),
  lifecycle: Lifecycle.default('annual'),
  notes: z.string().default(''),
  imageUrl: z.string().optional(),
  source: z.enum(['starter', 'user']).default('user'),
})
export type Crop = z.infer<typeof Crop>

export const Planting = z.object({
  id: z.string(),
  bedId: z.string(),
  sx: z.number().int().min(0).max(19),
  sy: z.number().int().min(0).max(19),
  cropId: z.string().nullable(),
  cropName: z.string().min(1),
  plantsPerSq: z.number().int().min(1).max(36),
  plantDate: isoDate,
  daysToHarvest: z.number().int().min(0).max(2000),
  harvestDuration: z.number().int().min(0).max(365),
  yieldPerPlant: z.number().min(0).max(100).default(0),
  note: z.string().default(''),
  sequenceIndex: z.number().int().min(0).max(2),
  parentPlantingId: z.string().nullable().default(null),
})
export type Planting = z.infer<typeof Planting>

export const LogEntry = z.object({
  id: z.string(),
  plantingId: z.string(),
  kind: LogKind,
  occurredOn: isoDate,
  note: z.string().default(''),
})
export type LogEntry = z.infer<typeof LogEntry>

export const SettingsRow = z.object({
  key: z.string(),
  value: z.unknown(),
})
export type SettingsRow = z.infer<typeof SettingsRow>

export const Backup = z.object({
  version: z.literal(1),
  exportedAt: z.number().int(),
  gardens: z.array(Garden),
  beds: z.array(Bed),
  plantings: z.array(Planting),
  crops: z.array(Crop),
  logEntries: z.array(LogEntry),
  settings: z.array(SettingsRow),
})
export type Backup = z.infer<typeof Backup>
