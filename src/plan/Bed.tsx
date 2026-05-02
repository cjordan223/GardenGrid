import * as ContextMenu from '@radix-ui/react-context-menu'
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'
import { useAppData } from '../data/app-data-context'
import type { Bed } from '../data/zod'
import { usePlanStore } from './planStore'
import { Item } from './contextMenuPrimitives'
import { Square } from './Square'

export function BedView({
  bed,
  cellSize,
  onOpenSquare,
  layoutEditMode,
}: {
  bed: Bed
  cellSize: number
  onOpenSquare: (bedId: string, sx: number, sy: number) => void
  layoutEditMode: boolean
}) {
  const setClipboardBed = usePlanStore((s) => s.setClipboardBed)
  const { clearBedPlantings, deleteBed } = useAppData()
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: bed.id,
    data: { kind: 'bed', bed },
    disabled: !layoutEditMode,
  })

  const left = bed.x * cellSize
  const top = bed.y * cellSize
  const width = bed.w * cellSize
  const height = bed.h * cellSize

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>
        <div
          ref={setNodeRef}
          {...(layoutEditMode ? listeners : {})}
          {...(layoutEditMode ? attributes : {})}
          style={{
            position: 'absolute',
            left,
            top,
            width,
            height,
            transform: CSS.Translate.toString(transform),
            opacity: isDragging ? 0.7 : 1,
            cursor: layoutEditMode ? (isDragging ? 'grabbing' : 'grab') : 'default',
          }}
          className="rounded border-2 border-soil-400 bg-soil-50/90 shadow-sm"
        >
          <BedTitle bed={bed} />
          <SquareGrid bed={bed} cellSize={cellSize} onOpenSquare={onOpenSquare} />
        </div>
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className="min-w-[160px] rounded-lg border border-soil-200 bg-white py-1 shadow-lg shadow-soil-900/10">
          <Item onSelect={() => setClipboardBed({ w: bed.w, h: bed.h, title: bed.title })}>Copy bed</Item>
          <Item onSelect={() => void clearBedPlantings(bed.id)}>Clear all squares</Item>
          <ContextMenu.Separator className="my-1 h-px bg-soil-100" />
          <Item destructive onSelect={() => void deleteBed(bed.id)}>
            Delete bed
          </Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}

function BedTitle({ bed }: { bed: Bed }) {
  const { saveBed } = useAppData()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(bed.title)

  async function commit() {
    setEditing(false)
    if (draft !== bed.title) await saveBed({ ...bed, title: draft })
  }

  return (
    <div
      className="absolute -top-6 left-0 right-0 flex items-center text-xs text-soil-600"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => void commit()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void commit()
            if (e.key === 'Escape') {
              setDraft(bed.title)
              setEditing(false)
            }
          }}
          className="w-full rounded border border-soil-300 bg-white px-1 py-0.5"
        />
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setDraft(bed.title)
            setEditing(true)
          }}
          className="truncate text-left hover:underline"
        >
          {bed.title || <span className="italic text-soil-300">untitled</span>}{' '}
          <span className="text-soil-400">
            {bed.w}x{bed.h}
          </span>
        </button>
      )}
    </div>
  )
}

function SquareGrid({
  bed,
  cellSize,
  onOpenSquare,
}: {
  bed: Bed
  cellSize: number
  onOpenSquare: (bedId: string, sx: number, sy: number) => void
}) {
  const cells: React.ReactNode[] = []
  for (let y = 0; y < bed.h; y++) {
    for (let x = 0; x < bed.w; x++) {
      cells.push(
        <Square
          key={`${x}-${y}`}
          bedId={bed.id}
          sx={x}
          sy={y}
          cellSize={cellSize}
          onOpen={(sx, sy) => onOpenSquare(bed.id, sx, sy)}
        />
      )
    }
  }
  return <div className="absolute inset-0">{cells}</div>
}
