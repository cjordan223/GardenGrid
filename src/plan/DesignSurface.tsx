import { useCallback, useMemo } from 'react'
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import * as ContextMenu from '@radix-ui/react-context-menu'
import { useAppData } from '../data/app-data-context'
import { newId } from '../lib/id'
import type { Bed } from '../data/zod'
import { BedView } from './Bed'
import { Item } from './contextMenuPrimitives'
import { cellSizePx, usePlanStore } from './planStore'
import { useDragRect } from './useDragRect'

const MIN_W = 16
const MIN_H = 12
const BUFFER = 4

function surfaceExtent(beds: Bed[] | undefined): { w: number; h: number } {
  let maxR = 0
  let maxB = 0
  for (const bed of beds ?? []) {
    maxR = Math.max(maxR, bed.x + bed.w)
    maxB = Math.max(maxB, bed.y + bed.h)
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
  const layoutEditMode = usePlanStore((s) => s.layoutEditMode)
  const zoomLevel = usePlanStore((s) => s.zoomLevel)
  const cellSize = cellSizePx(zoomLevel)
  const clipboardBed = usePlanStore((s) => s.clipboardBed)
  const setContextCell = usePlanStore((s) => s.setContextCell)
  const contextCell = usePlanStore((s) => s.contextCell)
  const { beds, garden, saveBed } = useAppData()

  const onCommitDragRect = useCallback(
    async (rect: { x: number; y: number; w: number; h: number }) => {
      if (!garden) return
      if (overlapsAny(rect, beds)) return
      await saveBed({
        id: newId(),
        gardenId: garden.id,
        x: rect.x,
        y: rect.y,
        w: rect.w,
        h: rect.h,
        title: '',
        updatedAt: new Date().toISOString(),
      })
    },
    [beds, garden, saveBed]
  )

  const { rect, onPointerDown } = useDragRect({ cellSize, onCommit: onCommitDragRect })

  const onDragEnd = useCallback(
    async (event: DragEndEvent) => {
      if (!layoutEditMode) return
      const data = event.active.data.current as { kind: string; bed: Bed } | undefined
      if (!data || data.kind !== 'bed') return
      const dx = Math.round(event.delta.x / cellSize)
      const dy = Math.round(event.delta.y / cellSize)
      if (dx === 0 && dy === 0) return
      const moved = { ...data.bed, x: data.bed.x + dx, y: data.bed.y + dy }
      if (overlapsAny(moved, beds.filter((other) => other.id !== data.bed.id))) return
      await saveBed(moved)
    },
    [beds, cellSize, layoutEditMode, saveBed]
  )

  const onPaste = useCallback(
    async (atCell: { x: number; y: number }) => {
      if (!layoutEditMode) return
      if (!clipboardBed || !garden) return
      const bed: Bed = {
        id: newId(),
        gardenId: garden.id,
        x: atCell.x,
        y: atCell.y,
        w: clipboardBed.w,
        h: clipboardBed.h,
        title: clipboardBed.title,
        updatedAt: new Date().toISOString(),
      }
      if (overlapsAny(bed, beds)) return
      await saveBed(bed)
    },
    [beds, clipboardBed, garden, layoutEditMode, saveBed]
  )

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))
  const dimensionLabel = useMemo(() => (rect ? `${rect.w}x${rect.h}` : null), [rect])
  const extent = useMemo(() => surfaceExtent(beds), [beds])

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <ContextMenu.Root>
        <ContextMenu.Trigger asChild>
          <div
            onPointerDown={layoutEditMode ? onPointerDown : undefined}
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
            {beds.map((bed) => (
              <BedView
                key={bed.id}
                bed={bed}
                cellSize={cellSize}
                onOpenSquare={onOpenSquare}
                layoutEditMode={layoutEditMode}
              />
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
                  <span className="absolute bottom-1 right-1 rounded bg-leaf-700 px-1.5 py-0.5 text-[10px] font-medium text-white">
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
              disabled={!layoutEditMode || !clipboardBed}
              onSelect={() => {
                if (!clipboardBed) return
                const at = contextCell ?? { x: 0, y: 0 }
                void onPaste(at)
              }}
            >
              {!layoutEditMode
                ? 'Enable layout edit to paste'
                : clipboardBed
                  ? `Paste bed (${clipboardBed.w}x${clipboardBed.h})`
                  : 'Nothing to paste'}
            </Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    </DndContext>
  )
}

function overlapsAny(a: { x: number; y: number; w: number; h: number }, beds: Bed[]) {
  return beds.some(
    (bed) =>
      a.x < bed.x + bed.w &&
      a.x + a.w > bed.x &&
      a.y < bed.y + bed.h &&
      a.y + a.h > bed.y
  )
}
