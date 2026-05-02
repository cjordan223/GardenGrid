import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { AppDataContextValue } from '../types/test-support'
import { usePlanStore } from '../plan/planStore'
import { AppShell } from './AppShell'

let mockAppData: AppDataContextValue

vi.mock('../auth/auth-context', () => ({
  useAuth: () => ({
    user: { email: 'gardener@example.com' },
  }),
}))

vi.mock('../data/app-data-context', () => ({
  useAppData: () => mockAppData,
}))

beforeEach(() => {
  usePlanStore.setState({
    zoomLevel: 0,
    bedViewMode: 'visual',
    layoutEditMode: false,
    selectedSquares: new Set(),
    selectionAnchor: null,
    dragRect: null,
    clipboardBed: null,
    armedCrop: null,
    contextCell: null,
  })

  mockAppData = {
    loading: false,
    error: null,
    profile: null,
    garden: {
      id: 'fdbbbfe6-fb64-459d-88fe-5bb9e28f124a',
      userId: '2c10e1c6-09c0-4d95-a55c-983453e41f3b',
      name: 'My Garden',
      zoomLevel: 3,
      bedViewMode: 'info',
      updatedAt: '2026-05-01T00:00:00.000Z',
    },
    beds: [],
    plantings: [],
    logs: [],
    userCrops: [],
    catalog: [],
    plantingsBySquare: new Map(),
    logsByPlanting: new Map(),
    refresh: vi.fn(async () => {}),
    saveProfile: vi.fn(async () => {}),
    saveGarden: vi.fn(async () => {}),
    saveBed: vi.fn(async () => {}),
    deleteBed: vi.fn(async () => {}),
    clearBedPlantings: vi.fn(async () => {}),
    savePlanting: vi.fn(async () => {}),
    deletePlanting: vi.fn(async () => {}),
    addLog: vi.fn(async () => {}),
    deleteLog: vi.fn(async () => {}),
    saveUserCrop: vi.fn(async () => {}),
    deleteUserCrop: vi.fn(async () => {}),
  }
})

describe('AppShell', () => {
  it('hydrates the persisted bed view mode and zoom level from the garden', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<div>Plan page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('Plan page')).toBeInTheDocument()
    expect(usePlanStore.getState().zoomLevel).toBe(3)
    expect(usePlanStore.getState().bedViewMode).toBe('info')
  })
})
