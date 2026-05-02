import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { newId } from '../lib/id'
import type {
  Bed,
  Garden,
  LogEntry,
  Planting,
  Profile,
  UserCrop,
  UserCropEditable,
  UserCropRow,
} from './zod'
import {
  BedRow as BedRowSchema,
  GardenRow as GardenRowSchema,
  LogEntryRow as LogEntryRowSchema,
  PlantingRow as PlantingRowSchema,
  ProfileRow as ProfileRowSchema,
  UserCropRow as UserCropRowSchema,
  bedFromRow,
  bedToRow,
  gardenFromRow,
  gardenToRow,
  logEntryFromRow,
  logEntryToRow,
  plantingFromRow,
  plantingToRow,
  profileFromRow,
  userCropFromRow,
} from './zod'

export type AppDataSnapshot = {
  profile: Profile
  garden: Garden
  beds: Bed[]
  plantings: Planting[]
  logs: LogEntry[]
  userCrops: UserCrop[]
}

function nowIso() {
  return new Date().toISOString()
}

function messageFromError(error: unknown) {
  if (error instanceof Error) return error.message
  return 'Unexpected request failure'
}

async function unwrapMany<T>(promise: PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const { data, error } = await promise
  if (error) throw new Error(error.message)
  return data ?? []
}

async function unwrapSingle<T>(
  promise: PromiseLike<{ data: T | null; error: { message: string } | null }>
) {
  const { data, error } = await promise
  if (error) throw new Error(error.message)
  if (!data) throw new Error('Expected a row but received none.')
  return data
}

async function maybeSingle<T>(
  promise: PromiseLike<{ data: T | null; error: { message: string } | null }>
) {
  const { data, error } = await promise
  if (error) throw new Error(error.message)
  return data
}

export async function ensureProfile(user: User): Promise<Profile> {
  const existing = await maybeSingle(
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
  )
  if (existing) {
    return profileFromRow(ProfileRowSchema.parse(existing))
  }

  const row = await unwrapSingle(
    supabase
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email ?? '',
        display_name:
          typeof user.user_metadata.display_name === 'string' ? user.user_metadata.display_name : '',
        avatar_url:
          typeof user.user_metadata.avatar_url === 'string' ? user.user_metadata.avatar_url : null,
        created_at: nowIso(),
        updated_at: nowIso(),
      })
      .select('*')
      .single()
  )
  return profileFromRow(ProfileRowSchema.parse(row))
}

export async function ensureGarden(userId: string): Promise<Garden> {
  const existing = await maybeSingle(
    supabase.from('gardens').select('*').eq('user_id', userId).maybeSingle()
  )
  if (existing) {
    return gardenFromRow(GardenRowSchema.parse(existing))
  }

  try {
    const row = await unwrapSingle(
      supabase
        .from('gardens')
        .insert({
          id: newId(),
          user_id: userId,
          name: 'My Garden',
          zoom_level: 2,
          bed_view_mode: 'visual',
          updated_at: nowIso(),
        })
        .select('*')
        .single()
    )
    return gardenFromRow(GardenRowSchema.parse(row))
  } catch (error) {
    const retry = await maybeSingle(
      supabase.from('gardens').select('*').eq('user_id', userId).maybeSingle()
    )
    if (retry) return gardenFromRow(GardenRowSchema.parse(retry))
    throw new Error(messageFromError(error), { cause: error })
  }
}

export async function loadAppData(user: User): Promise<AppDataSnapshot> {
  const profile = await ensureProfile(user)
  const garden = await ensureGarden(user.id)

  const bedRows = (await unwrapMany(
    supabase.from('beds').select('*').eq('garden_id', garden.id).order('updated_at', { ascending: true })
  )).map((row) => BedRowSchema.parse(row))
  const beds = bedRows.map(bedFromRow)

  const bedIds = beds.map((bed) => bed.id)
  const plantingRows = bedIds.length
    ? (await unwrapMany(
        supabase.from('plantings').select('*').in('bed_id', bedIds).order('sequence_index', { ascending: true })
      )).map((row) => PlantingRowSchema.parse(row))
    : []
  const plantings = plantingRows.map(plantingFromRow)

  const plantingIds = plantings.map((planting) => planting.id)
  const logRows = plantingIds.length
    ? (await unwrapMany(
        supabase.from('log_entries').select('*').in('planting_id', plantingIds).order('occurred_on', { ascending: true })
      )).map((row) => LogEntryRowSchema.parse(row))
    : []
  const logs = logRows.map(logEntryFromRow)

  const userCropRows = (await unwrapMany(
    supabase.from('user_crops').select('*').eq('user_id', user.id).order('name', { ascending: true })
  )).map((row) => UserCropRowSchema.parse(row))
  const userCrops = userCropRows.map(userCropFromRow)

  return { profile, garden, beds, plantings, logs, userCrops }
}

export async function saveProfile(profile: Profile) {
  const row = await unwrapSingle(
    supabase
      .from('profiles')
      .update({
        email: profile.email,
        display_name: profile.displayName,
        avatar_url: profile.avatarUrl,
        updated_at: nowIso(),
      })
      .eq('id', profile.id)
      .select('*')
      .single()
  )
  return profileFromRow(ProfileRowSchema.parse(row))
}

export async function saveGarden(garden: Garden) {
  const row = await unwrapSingle(
    supabase.from('gardens').upsert(gardenToRow({ ...garden, updatedAt: nowIso() })).select('*').single()
  )
  return gardenFromRow(GardenRowSchema.parse(row))
}

export async function saveBed(bed: Bed) {
  const row = await unwrapSingle(
    supabase.from('beds').upsert(bedToRow({ ...bed, updatedAt: nowIso() })).select('*').single()
  )
  return bedFromRow(BedRowSchema.parse(row))
}

export async function deleteBed(bedId: string) {
  const { error } = await supabase.from('beds').delete().eq('id', bedId)
  if (error) throw new Error(error.message)
}

export async function clearPlantingsByBed(bedId: string) {
  const { error } = await supabase.from('plantings').delete().eq('bed_id', bedId)
  if (error) throw new Error(error.message)
}

export async function savePlanting(planting: Planting) {
  const row = await unwrapSingle(
    supabase.from('plantings').upsert(plantingToRow(planting)).select('*').single()
  )
  return plantingFromRow(PlantingRowSchema.parse(row))
}

export async function deletePlanting(plantingId: string) {
  const { error } = await supabase.from('plantings').delete().eq('id', plantingId)
  if (error) throw new Error(error.message)
}

export async function addLog(log: LogEntry) {
  const row = await unwrapSingle(
    supabase.from('log_entries').insert(logEntryToRow(log)).select('*').single()
  )
  return logEntryFromRow(LogEntryRowSchema.parse(row))
}

export async function deleteLog(logId: string) {
  const { error } = await supabase.from('log_entries').delete().eq('id', logId)
  if (error) throw new Error(error.message)
}

export async function saveUserCrop(
  userId: string,
  crop: UserCropEditable & { id?: string }
): Promise<UserCrop> {
  const timestamp = nowIso()
  const row = UserCropRowSchema.parse({
    id: crop.id ?? newId(),
    user_id: userId,
    name: crop.name,
    plants_per_sq: crop.plantsPerSq,
    days_to_maturity: crop.daysToMaturity,
    harvest_window_days: crop.harvestWindowDays,
    watering_interval_days: crop.wateringIntervalDays,
    fertilizing_interval_days: crop.fertilizingIntervalDays,
    lifecycle: crop.lifecycle,
    notes: crop.notes,
    created_at: timestamp,
    updated_at: timestamp,
  })

  const existing = crop.id
    ? await maybeSingle<UserCropRow>(supabase.from('user_crops').select('*').eq('id', crop.id).maybeSingle())
    : null

  const nextRow: UserCropRow = existing
    ? UserCropRowSchema.parse({ ...existing, ...row, created_at: existing.created_at, updated_at: timestamp })
    : row

  const saved = await unwrapSingle(
    supabase.from('user_crops').upsert(nextRow).select('*').single()
  )
  return userCropFromRow(UserCropRowSchema.parse(saved))
}

export async function deleteUserCrop(cropId: string) {
  const { error } = await supabase.from('user_crops').delete().eq('id', cropId)
  if (error) throw new Error(error.message)
}
