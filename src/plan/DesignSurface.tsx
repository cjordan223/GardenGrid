import { useCallback, useEffect, useMemo } from 'react'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import * as ContextMenu from '@radix-ui/react-context-menu'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/schema'
import { bedsRepo } from '../db/repos/beds'
import { gardensRepo } from '../db/repos/gardens'
import { newId } from '../lib/id'
import type { Bed } from '../db/zod'
import { BedView } from './Bed'
import { Item } from './contextMenuPrimitives'
import { cellSizePx, usePlanStore } from './planStore'
import { useDragRect } from './useDragRect'

// Surface auto-sizes to fit beds + a small buffer of empty cells you can
// drag into. Bumps up as beds are placed near the right/bottom edge.
const MIN_W = 16
const MIN_H = 12
const BUFFER = 4

function surfaceExtent(beds: Bed[] | undefined): { w: number; h: number } {
  let maxR = 0
  let maxB = 0
  for (const b of beds ?? []) {
    maxR = Math.max(maxR, b.x + b.w)
    maxB = Math.max(maxB, b.y + b.h)
  }
  return {
    w: Math.max(MIN_W, maxR + BUFFER),
    h: Math.max(MIN_H, maxB + BUFFER),
  }
}

export function DesignSurface({
  onOpenSquare,
}: {
  onOpenSquare: (bedId: string, sx: number, sy: number) => void
}) {
  const zoomLevel = usePlanStore((s) => s.zoomLevel)
  const cellSize = cellSizePx(zoomLevel)
  const clipboardBed = usePlanStore((s) => s.clipboardBed)
  const setContextCell = usePlanStore((s) => s.setContextCell)
  const contextCell = usePlanStore((s) => s.contextCell)

  const garden = useLiveQuery(() => db.gardens.toCollection().first(), [])
  const beds = useLiveQuery(
    async () => (garden ? bedsRepo.byGarden(garden.id) : []),
    [garden?.id]
  )

  const onCommitDragRect = useCallback(
    async (r: { x: number; y: number; w: number; h: number }) => {
      if (!garden) return
      if (overlapsAny(r, beds ?? [])) return
      await bedsRepo.put({
        id: newId(),
        gardenId: garden.id,
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        title: '',
        updatedAt: 0,
      })
    },
    [garden, beds]
  )

  const { rect, onPointerDown } = useDragRect({ cellSize, onCommit: onCommitDragRect })

  const onDragEnd = useCallback(
    async (e: DragEndEvent) => {
      const data = e.active.data.current as { kind: string; bed: Bed } | undefined
      if (!data || data.kind !== 'bed') return
      const dx = Math.round(e.delta.x / cellSize)
      const dy = Math.round(e.delta.y / cellSize)
      if (dx === 0 && dy === 0) return
      const b = data.bed
      const moved: Bed = { ...b, x: b.x + dx, y: b.y + dy }
      if (overlapsAny(moved, (beds ?? []).filter((other) => other.id !== b.id))) return
      await bedsRepo.put(moved)
    },
    [cellSize, beds]
  )

  const onPaste = useCallback(
    async (atCell: { x: number; y: number }) => {
      if (!clipboardBed || !garden) return
      const bed: Bed = {
        id: newId(),
        gardenId: garden.id,
        x: atCell.x,
        y: atCell.y,
        w: clipboardBed.w,
        h: clipboardBed.h,
        title: clipboardBed.title,
        updatedAt: 0,
      }
      if (overlapsAny(bed, beds ?? [])) return
      await bedsRepo.put(bed)
    },
    [clipboardBed, garden, beds]
  )

  // Reset zoom level write-through to garden record on change.
  // (Cheap to call; useLiveQuery already debounces re-renders.)
  useSyncZoomToGarden(zoomLevel)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  const dimensionLabel = useMemo(() => {
    if (!rect) return null
    return `${rect.w}×${rect.h}`
  }, [rect])

  const extent = useMemo(() => surfaceExtent(beds), [beds])

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <ContextMenu.Root>
        <ContextMenu.Trigger asChild>
          <div
            onPointerDown={onPointerDown}
            onContextMenu={(e) => {
              const bbox = e.currentTarget.getBoundingClientRect()
              const cx = Math.floor((e.clientX - bbox.left) / cellSize)
              const cy = Math.floor((e.clientY - bbox.top) / cellSize)
              setContextCell({ x: cx, y: cy })
            }}
            style={{
              width: extent.w * cellSize,
              height: extent.h * cellSize,
              backgroundImage:
                'linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.06) 1px, transparent 1px)',
              backgroundSize: `${cellSize}px ${cellSize}px`,
            }}
            className="relative bg-white"
          >
            {beds?.map((b) => (
              <BedView key={b.id} bed={b} cellSize={cellSize} onOpenSquare={onOpenSquare} />
            ))}
            {rect && (
              <div
                style={{
                  position: 'absolute',
                  left: rect.x * cellSize,
                  top: rect.y * cellSize,
                  width: rect.w * cellSize,
                  height: rect.h * cellSize,
                }}
                className="pointer-events-none rounded border-2 border-dashed border-leaf-500 bg-leaf-200/40"
              >
                {dimensionLabel && (
                  <span className="absolute right-1 bottom-1 rounded bg-leaf-700 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    {dimensionLabel}
                  </span>
                )}
              </div>
            )}
          </div>
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content
            className="min-w-[160px] rounded-md border border-stone-200 bg-white py-1 shadow-md"
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <Item
              onSelect={() => {
                if (!clipboardBed) return
                const at = contextCell ?? { x: 0, y: 0 }
                void onPaste(at)
              }}
            >
              {clipboardBed ? `Paste bed (${clipboardBed.w}×${clipboardBed.h})` : 'Nothing to paste'}
            </Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    </DndContext>
  )
}

function overlapsAny(a: { x: number; y: number; w: number; h: number }, beds: Bed[]) {
  return beds.some(
    (b) =>
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
  )
}

function useSyncZoomToGarden(zoomLevel: number) {
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const g = await db.gardens.toCollection().first()
      if (!g || cancelled || g.zoomLevel === zoomLevel) return
      await gardensRepo.put({ ...g, zoomLevel })
    })()
    return () => {
      cancelled = true
    }
  }, [zoomLevel])
}
