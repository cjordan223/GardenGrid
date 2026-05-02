import { create } from 'zustand'
import type { Bed, BedViewMode, CatalogCrop } from '../data/zod'

export const ZOOM_STEPS = [52, 64, 80, 100, 125] as const
export const MIN_ZOOM = 0
export const MAX_ZOOM = ZOOM_STEPS.length - 1

export type SquareKey = `${string}:${number}:${number}`

export function squareKey(bedId: string, sx: number, sy: number): SquareKey {
  return `${bedId}:${sx}:${sy}`
}

export function parseSquareKey(k: SquareKey): { bedId: string; sx: number; sy: number } {
  const lastColon = k.lastIndexOf(':')
  const secondLastColon = k.lastIndexOf(':', lastColon - 1)
  return {
    bedId: k.slice(0, secondLastColon),
    sx: Number(k.slice(secondLastColon + 1, lastColon)),
    sy: Number(k.slice(lastColon + 1)),
  }
}

type PlanState = {
  zoomLevel: number
  bedViewMode: BedViewMode
  layoutEditMode: boolean
  selectedSquares: Set<SquareKey>
  selectionAnchor: SquareKey | null
  dragRect: { x: number; y: number; w: number; h: number } | null
  clipboardBed: Pick<Bed, 'w' | 'h' | 'title'> | null
  armedCrop: CatalogCrop | null
  contextCell: { x: number; y: number } | null

  setZoom: (n: number) => void
  setBedViewMode: (mode: BedViewMode) => void
  setLayoutEditMode: (enabled: boolean) => void
  toggleLayoutEditMode: () => void
  zoomIn: () => void
  zoomOut: () => void
  setDragRect: (r: PlanState['dragRect']) => void
  setContextCell: (c: PlanState['contextCell']) => void
  toggleSquare: (key: SquareKey) => void
  rangeSelectInBed: (key: SquareKey) => void
  clearSelection: () => void
  setClipboardBed: (b: PlanState['clipboardBed']) => void
  armCrop: (c: CatalogCrop) => void
  disarm: () => void
}

export const usePlanStore = create<PlanState>((set) => ({
  zoomLevel: 2,
  bedViewMode: 'visual',
  layoutEditMode: false,
  selectedSquares: new Set(),
  selectionAnchor: null,
  dragRect: null,
  clipboardBed: null,
  armedCrop: null,
  contextCell: null,

  setZoom: (n) => set({ zoomLevel: clamp(n, MIN_ZOOM, MAX_ZOOM) }),
  setBedViewMode: (mode) => set({ bedViewMode: mode }),
  setLayoutEditMode: (enabled) => set({ layoutEditMode: enabled }),
  toggleLayoutEditMode: () => set((s) => ({ layoutEditMode: !s.layoutEditMode })),
  zoomIn: () => set((s) => ({ zoomLevel: clamp(s.zoomLevel + 1, MIN_ZOOM, MAX_ZOOM) })),
  zoomOut: () => set((s) => ({ zoomLevel: clamp(s.zoomLevel - 1, MIN_ZOOM, MAX_ZOOM) })),
  setDragRect: (r) => set({ dragRect: r }),
  setContextCell: (c) => set({ contextCell: c }),
  toggleSquare: (key) =>
    set((s) => {
      const next = new Set(s.selectedSquares)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return { selectedSquares: next, selectionAnchor: key }
    }),
  rangeSelectInBed: (key) =>
    set((s) => {
      if (!s.selectionAnchor) {
        const single = new Set([key])
        return { selectedSquares: single, selectionAnchor: key }
      }
      const a = parseSquareKey(s.selectionAnchor)
      const b = parseSquareKey(key)
      if (a.bedId !== b.bedId) {
        const next = new Set(s.selectedSquares)
        next.add(key)
        return { selectedSquares: next, selectionAnchor: key }
      }
      const x0 = Math.min(a.sx, b.sx)
      const x1 = Math.max(a.sx, b.sx)
      const y0 = Math.min(a.sy, b.sy)
      const y1 = Math.max(a.sy, b.sy)
      const next = new Set(s.selectedSquares)
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          next.add(squareKey(a.bedId, x, y))
        }
      }
      return { selectedSquares: next, selectionAnchor: key }
    }),
  clearSelection: () => set({ selectedSquares: new Set(), selectionAnchor: null }),
  setClipboardBed: (b) => set({ clipboardBed: b }),
  armCrop: (c) => set({ armedCrop: c }),
  disarm: () => set({ armedCrop: null }),
}))

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n))
}

export function cellSizePx(zoomLevel: number): number {
  return ZOOM_STEPS[clamp(zoomLevel, MIN_ZOOM, MAX_ZOOM)]
}
