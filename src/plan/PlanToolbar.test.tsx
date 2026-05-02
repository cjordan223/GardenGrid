import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AppDataContextValue } from '../types/test-support'
import { usePlanStore } from './planStore'
import { PlanToolbar } from './PlanToolbar'

let mockAppData: AppDataContextValue

vi.mock('../data/app-data-context', () => ({
  useAppData: () => mockAppData,
}))

vi.mock('./AddBedDialog', () => ({
  AddBedDialog: () => null,
}))

beforeEach(() => {
  usePlanStore.setState({
    zoomLevel: 2,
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
      id: '0d7a7f77-71fd-4758-b1cb-346479dbdd7f',
      userId: '2d11c11b-5de6-4b53-ad53-f5a9a36d19fb',
      name: 'My Garden',
      zoomLevel: 2,
      bedViewMode: 'visual',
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

describe('PlanToolbar', () => {
  it('switches bed view mode and persists it to the garden record', async () => {
    render(<PlanToolbar />)

    fireEvent.click(screen.getByRole('button', { name: 'Info' }))

    expect(usePlanStore.getState().bedViewMode).toBe('info')
    await waitFor(() =>
      expect(mockAppData.saveGarden).toHaveBeenCalledWith(
        expect.objectContaining({ bedViewMode: 'info' })
      )
    )
  })
})
