import { createContext, useContext } from 'react'
import type {
  Bed,
  CatalogCrop,
  Garden,
  LogEntry,
  Planting,
  Profile,
  UserCrop,
  UserCropEditable,
} from './zod'

export type AppDataContextValue = {
  loading: boolean
  error: Error | null
  profile: Profile | null
  garden: Garden | null
  beds: Bed[]
  plantings: Planting[]
  logs: LogEntry[]
  userCrops: UserCrop[]
  catalog: CatalogCrop[]
  plantingsBySquare: Map<string, Planting[]>
  logsByPlanting: Map<string, LogEntry[]>
  refresh: () => Promise<void>
  saveProfile: (profile: Profile) => Promise<void>
  saveGarden: (garden: Garden) => Promise<void>
  saveBed: (bed: Bed) => Promise<void>
  deleteBed: (bedId: string) => Promise<void>
  clearBedPlantings: (bedId: string) => Promise<void>
  savePlanting: (planting: Planting) => Promise<void>
  deletePlanting: (plantingId: string) => Promise<void>
  addLog: (log: LogEntry) => Promise<void>
  deleteLog: (logId: string) => Promise<void>
  saveUserCrop: (crop: UserCropEditable & { id?: string }) => Promise<void>
  deleteUserCrop: (cropId: string) => Promise<void>
}

export const AppDataContext = createContext<AppDataContextValue | null>(null)

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
