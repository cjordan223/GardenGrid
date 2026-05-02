import { useCallback, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addLog as addLogRow,
  clearPlantingsByBed,
  deleteBed as deleteBedRow,
  deleteLog as deleteLogRow,
  deletePlanting as deletePlantingRow,
  deleteUserCrop as deleteUserCropRow,
  loadAppData,
  saveBed as saveBedRow,
  saveGarden as saveGardenRow,
  savePlanting as savePlantingRow,
  saveProfile as saveProfileRow,
  saveUserCrop as saveUserCropRow,
} from './api'
import { STARTER_CROPS } from './starterCatalog'
import type { LogEntry, Planting } from './zod'
import { useAuth } from '../auth/auth-context'
import { squareKey } from '../plan/planStore'
import { AppDataContext, type AppDataContextValue } from './app-data-context'

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const appQuery = useQuery({
    queryKey: ['appData', user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) throw new Error('Missing authenticated user.')
      return loadAppData(user)
    },
  })

  const invalidate = useCallback(async () => {
    if (!user) return
    await queryClient.invalidateQueries({ queryKey: ['appData', user.id] })
  }, [queryClient, user])

  const plantingsBySquare = useMemo(() => {
    const map = new Map<string, Planting[]>()
    for (const planting of appQuery.data?.plantings ?? []) {
      const key = squareKey(planting.bedId, planting.sx, planting.sy)
      const list = map.get(key) ?? []
      list.push(planting)
      map.set(key, list)
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.sequenceIndex - b.sequenceIndex)
    }
    return map
  }, [appQuery.data?.plantings])

  const logsByPlanting = useMemo(() => {
    const map = new Map<string, LogEntry[]>()
    for (const log of appQuery.data?.logs ?? []) {
      const list = map.get(log.plantingId) ?? []
      list.push(log)
      map.set(log.plantingId, list)
    }
    return map
  }, [appQuery.data?.logs])

  const value = useMemo<AppDataContextValue>(
    () => ({
      loading: appQuery.isLoading,
      error: appQuery.error instanceof Error ? appQuery.error : null,
      profile: appQuery.data?.profile ?? null,
      garden: appQuery.data?.garden ?? null,
      beds: appQuery.data?.beds ?? [],
      plantings: appQuery.data?.plantings ?? [],
      logs: appQuery.data?.logs ?? [],
      userCrops: appQuery.data?.userCrops ?? [],
      catalog: [...STARTER_CROPS, ...(appQuery.data?.userCrops ?? [])].sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
      plantingsBySquare,
      logsByPlanting,
      refresh: invalidate,
      async saveProfile(profile) {
        await saveProfileRow(profile)
        await invalidate()
      },
      async saveGarden(garden) {
        await saveGardenRow(garden)
        await invalidate()
      },
      async saveBed(bed) {
        await saveBedRow(bed)
        await invalidate()
      },
      async deleteBed(bedId) {
        await deleteBedRow(bedId)
        await invalidate()
      },
      async clearBedPlantings(bedId) {
        await clearPlantingsByBed(bedId)
        await invalidate()
      },
      async savePlanting(planting) {
        await savePlantingRow(planting)
        await invalidate()
      },
      async deletePlanting(plantingId) {
        await deletePlantingRow(plantingId)
        await invalidate()
      },
      async addLog(log) {
        await addLogRow(log)
        await invalidate()
      },
      async deleteLog(logId) {
        await deleteLogRow(logId)
        await invalidate()
      },
      async saveUserCrop(crop) {
        if (!user) throw new Error('Missing authenticated user.')
        await saveUserCropRow(user.id, crop)
        await invalidate()
      },
      async deleteUserCrop(cropId) {
        await deleteUserCropRow(cropId)
        await invalidate()
      },
    }),
    [appQuery.data, appQuery.error, appQuery.isLoading, invalidate, logsByPlanting, plantingsBySquare, user]
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}
