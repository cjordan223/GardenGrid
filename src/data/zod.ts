import { z } from 'zod'

export const Lifecycle = z.enum(['annual', 'perennial'])
export type Lifecycle = z.infer<typeof Lifecycle>

export const BedViewMode = z.enum(['visual', 'info'])
export type BedViewMode = z.infer<typeof BedViewMode>

export const LogKind = z.enum(['planted', 'harvested', 'watered', 'fertilized', 'note'])
export type LogKind = z.infer<typeof LogKind>

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD')
const isoTimestamp = z.string().min(1)

const cropFields = {
  name: z.string().min(1),
  plantsPerSq: z.number().int().min(1).max(36),
  daysToMaturity: z.number().int().min(1).max(2000),
  harvestWindowDays: z.number().int().min(0).max(365).default(14),
  wateringIntervalDays: z.number().int().min(0).max(60).default(2),
  fertilizingIntervalDays: z.number().int().min(0).max(365).default(0),
  lifecycle: Lifecycle.default('annual'),
  notes: z.string().default(''),
}

export const Profile = z.object({
  id: z.string().uuid(),
  email: z.string(),
  displayName: z.string().default(''),
  avatarUrl: z.string().nullable().default(null),
  createdAt: isoTimestamp,
  updatedAt: isoTimestamp,
})
export type Profile = z.infer<typeof Profile>

export const Garden = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string().min(1),
  zoomLevel: z.number().int().min(0).max(4),
  bedViewMode: BedViewMode.default('visual'),
  updatedAt: isoTimestamp,
})
export type Garden = z.infer<typeof Garden>

export const Bed = z.object({
  id: z.string().uuid(),
  gardenId: z.string().uuid(),
  x: z.number().int().min(-1000).max(1000),
  y: z.number().int().min(-1000).max(1000),
  w: z.number().int().min(1).max(20),
  h: z.number().int().min(1).max(20),
  title: z.string().default(''),
  updatedAt: isoTimestamp,
})
export type Bed = z.infer<typeof Bed>

export const StarterCrop = z.object({
  id: z.string(),
  source: z.literal('starter'),
  ...cropFields,
})
export type StarterCrop = z.infer<typeof StarterCrop>

export const UserCrop = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  source: z.literal('user'),
  createdAt: isoTimestamp,
  updatedAt: isoTimestamp,
  ...cropFields,
})
export type UserCrop = z.infer<typeof UserCrop>

export const CatalogCrop = z.discriminatedUnion('source', [StarterCrop, UserCrop])
export type CatalogCrop = z.infer<typeof CatalogCrop>

export const UserCropEditable = z.object(cropFields)
export type UserCropEditable = z.infer<typeof UserCropEditable>

export const Planting = z.object({
  id: z.string().uuid(),
  bedId: z.string().uuid(),
  sx: z.number().int().min(0).max(19),
  sy: z.number().int().min(0).max(19),
  sourceCropId: z.string().uuid().nullable().default(null),
  cropName: z.string().min(1),
  plantsPerSq: z.number().int().min(1).max(36),
  plantDate: isoDate,
  daysToHarvest: z.number().int().min(0).max(2000),
  harvestDuration: z.number().int().min(0).max(365),
  yieldPerPlant: z.number().min(0).max(100).default(0),
  note: z.string().default(''),
  sequenceIndex: z.number().int().min(0).max(2),
  parentPlantingId: z.string().uuid().nullable().default(null),
})
export type Planting = z.infer<typeof Planting>

export const LogEntry = z.object({
  id: z.string().uuid(),
  plantingId: z.string().uuid(),
  kind: LogKind,
  occurredOn: isoDate,
  note: z.string().default(''),
})
export type LogEntry = z.infer<typeof LogEntry>

export const ProfileRow = z.object({
  id: z.string().uuid(),
  email: z.string().nullable(),
  display_name: z.string(),
  avatar_url: z.string().nullable(),
  created_at: isoTimestamp,
  updated_at: isoTimestamp,
})
export type ProfileRow = z.infer<typeof ProfileRow>

export const GardenRow = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  name: z.string(),
  zoom_level: z.number().int(),
  bed_view_mode: BedViewMode.default('visual'),
  updated_at: isoTimestamp,
})
export type GardenRow = z.infer<typeof GardenRow>

export const BedRow = z.object({
  id: z.string().uuid(),
  garden_id: z.string().uuid(),
  x: z.number().int(),
  y: z.number().int(),
  w: z.number().int(),
  h: z.number().int(),
  title: z.string(),
  updated_at: isoTimestamp,
})
export type BedRow = z.infer<typeof BedRow>

export const UserCropRow = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  name: z.string(),
  plants_per_sq: z.number().int(),
  days_to_maturity: z.number().int(),
  harvest_window_days: z.number().int(),
  watering_interval_days: z.number().int(),
  fertilizing_interval_days: z.number().int(),
  lifecycle: Lifecycle,
  notes: z.string(),
  created_at: isoTimestamp,
  updated_at: isoTimestamp,
})
export type UserCropRow = z.infer<typeof UserCropRow>

export const PlantingRow = z.object({
  id: z.string().uuid(),
  bed_id: z.string().uuid(),
  sx: z.number().int(),
  sy: z.number().int(),
  source_crop_id: z.string().uuid().nullable(),
  crop_name: z.string(),
  plants_per_sq: z.number().int(),
  plant_date: isoDate,
  days_to_harvest: z.number().int(),
  harvest_duration: z.number().int(),
  yield_per_plant: z.number(),
  note: z.string(),
  sequence_index: z.number().int(),
  parent_planting_id: z.string().uuid().nullable(),
})
export type PlantingRow = z.infer<typeof PlantingRow>

export const LogEntryRow = z.object({
  id: z.string().uuid(),
  planting_id: z.string().uuid(),
  kind: LogKind,
  occurred_on: isoDate,
  note: z.string(),
})
export type LogEntryRow = z.infer<typeof LogEntryRow>

export function profileFromRow(row: ProfileRow): Profile {
  return Profile.parse({
    id: row.id,
    email: row.email ?? '',
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  })
}

export function gardenFromRow(row: GardenRow): Garden {
  return Garden.parse({
    id: row.id,
    userId: row.user_id,
    name: row.name,
    zoomLevel: row.zoom_level,
    bedViewMode: row.bed_view_mode,
    updatedAt: row.updated_at,
  })
}

export function bedFromRow(row: BedRow): Bed {
  return Bed.parse({
    id: row.id,
    gardenId: row.garden_id,
    x: row.x,
    y: row.y,
    w: row.w,
    h: row.h,
    title: row.title,
    updatedAt: row.updated_at,
  })
}

export function userCropFromRow(row: UserCropRow): UserCrop {
  return UserCrop.parse({
    id: row.id,
    userId: row.user_id,
    source: 'user',
    name: row.name,
    plantsPerSq: row.plants_per_sq,
    daysToMaturity: row.days_to_maturity,
    harvestWindowDays: row.harvest_window_days,
    wateringIntervalDays: row.watering_interval_days,
    fertilizingIntervalDays: row.fertilizing_interval_days,
    lifecycle: row.lifecycle,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  })
}

export function plantingFromRow(row: PlantingRow): Planting {
  return Planting.parse({
    id: row.id,
    bedId: row.bed_id,
    sx: row.sx,
    sy: row.sy,
    sourceCropId: row.source_crop_id,
    cropName: row.crop_name,
    plantsPerSq: row.plants_per_sq,
    plantDate: row.plant_date,
    daysToHarvest: row.days_to_harvest,
    harvestDuration: row.harvest_duration,
    yieldPerPlant: row.yield_per_plant,
    note: row.note,
    sequenceIndex: row.sequence_index,
    parentPlantingId: row.parent_planting_id,
  })
}

export function logEntryFromRow(row: LogEntryRow): LogEntry {
  return LogEntry.parse({
    id: row.id,
    plantingId: row.planting_id,
    kind: row.kind,
    occurredOn: row.occurred_on,
    note: row.note,
  })
}

export function gardenToRow(garden: Garden): GardenRow {
  return GardenRow.parse({
    id: garden.id,
    user_id: garden.userId,
    name: garden.name,
    zoom_level: garden.zoomLevel,
    bed_view_mode: garden.bedViewMode,
    updated_at: garden.updatedAt,
  })
}

export function bedToRow(bed: Bed): BedRow {
  return BedRow.parse({
    id: bed.id,
    garden_id: bed.gardenId,
    x: bed.x,
    y: bed.y,
    w: bed.w,
    h: bed.h,
    title: bed.title,
    updated_at: bed.updatedAt,
  })
}

export function userCropToRow(crop: UserCrop): UserCropRow {
  return UserCropRow.parse({
    id: crop.id,
    user_id: crop.userId,
    name: crop.name,
    plants_per_sq: crop.plantsPerSq,
    days_to_maturity: crop.daysToMaturity,
    harvest_window_days: crop.harvestWindowDays,
    watering_interval_days: crop.wateringIntervalDays,
    fertilizing_interval_days: crop.fertilizingIntervalDays,
    lifecycle: crop.lifecycle,
    notes: crop.notes,
    created_at: crop.createdAt,
    updated_at: crop.updatedAt,
  })
}

export function plantingToRow(planting: Planting): PlantingRow {
  return PlantingRow.parse({
    id: planting.id,
    bed_id: planting.bedId,
    sx: planting.sx,
    sy: planting.sy,
    source_crop_id: planting.sourceCropId,
    crop_name: planting.cropName,
    plants_per_sq: planting.plantsPerSq,
    plant_date: planting.plantDate,
    days_to_harvest: planting.daysToHarvest,
    harvest_duration: planting.harvestDuration,
    yield_per_plant: planting.yieldPerPlant,
    note: planting.note,
    sequence_index: planting.sequenceIndex,
    parent_planting_id: planting.parentPlantingId,
  })
}

export function logEntryToRow(log: LogEntry): LogEntryRow {
  return LogEntryRow.parse({
    id: log.id,
    planting_id: log.plantingId,
    kind: log.kind,
    occurred_on: log.occurredOn,
    note: log.note,
  })
}
