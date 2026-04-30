import * as ContextMenu from '@radix-ui/react-context-menu'
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'
import type { Bed } from '../db/zod'
import { bedsRepo } from '../db/repos/beds'
import { plantingsRepo } from '../db/repos/plantings'
import { usePlanStore } from './planStore'
import { Item } from './contextMenuPrimitives'
import { Square } from './Square'

export function BedView({
  bed,
  cellSize,
  onOpenSquare,
}: {
  bed: Bed
  cellSize: number
  onOpenSquare: (bedId: string, sx: number, sy: number) => void
}) {
  const setClipboardBed = usePlanStore((s) => s.setClipboardBed)
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: bed.id,
    data: { kind: 'bed', bed },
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
          {...listeners}
          {...attributes}
          style={{
            position: 'absolute',
            left,
            top,
            width,
            height,
            transform: CSS.Translate.toString(transform),
            opacity: isDragging ? 0.7 : 1,
            cursor: isDragging ? 'grabbing' : 'grab',
          }}
          className="rounded border-2 border-leaf-400 bg-leaf-50/80 shadow-sm"
        >
          <BedTitle bed={bed} />
          <SquareGrid bed={bed} cellSize={cellSize} onOpenSquare={onOpenSquare} />
        </div>
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className="min-w-[160px] rounded-md border border-stone-200 bg-white py-1 shadow-md">
          <Item
            onSelect={() =>
              setClipboardBed({ w: bed.w, h: bed.h, title: bed.title })
            }
          >
            Copy bed
          </Item>
          <Item onSelect={() => void plantingsRepo.deleteByBed(bed.id)}>
            Clear all squares
          </Item>
          <ContextMenu.Separator className="my-1 h-px bg-stone-100" />
          <Item destructive onSelect={() => void bedsRepo.delete(bed.id)}>
            Delete bed
          </Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}

function BedTitle({ bed }: { bed: Bed }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(bed.title)

  async function commit() {
    setEditing(false)
    if (draft !== bed.title) {
      await bedsRepo.put({ ...bed, title: draft })
    }
  }

  return (
    <div
      className="absolute -top-6 left-0 right-0 flex items-center text-xs text-leaf-700"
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
          className="w-full rounded border border-leaf-300 bg-white px-1 py-0.5"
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
          {bed.title || <span className="italic text-stone-400">untitled</span>}{' '}
          <span className="text-stone-400">
            {bed.w}×{bed.h}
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
