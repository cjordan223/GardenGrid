import { useLiveQuery } from 'dexie-react-hooks'
import { plantingsRepo } from '../db/repos/plantings'
import { plantCropInSquare } from './plantingActions'
import { squareKey, usePlanStore } from './planStore'

type Props = {
  bedId: string
  sx: number
  sy: number
  cellSize: number
  onOpen: (sx: number, sy: number) => void
}

export function Square({ bedId, sx, sy, cellSize, onOpen }: Props) {
  const plantings = useLiveQuery(() => plantingsRepo.bySquare(bedId, sx, sy), [bedId, sx, sy])
  const active = plantings?.[0]
  const hasMore = (plantings?.length ?? 0) > 1

  const armed = usePlanStore((s) => s.armedCrop)
  const isSelected = usePlanStore((s) => s.selectedSquares.has(squareKey(bedId, sx, sy)))
  const toggleSquare = usePlanStore((s) => s.toggleSquare)
  const rangeSelect = usePlanStore((s) => s.rangeSelectInBed)

  function handleClick(e: React.MouseEvent) {
    e.stopPropagation()
    const key = squareKey(bedId, sx, sy)

    // Modifier keys take precedence over both arming and editing.
    if (e.shiftKey) {
      rangeSelect(key, 0)
      return
    }
    if (e.metaKey || e.ctrlKey) {
      toggleSquare(key)
      return
    }

    // Armed crop and the square is empty → plant directly.
    if (armed && !active) {
      void plantCropInSquare(bedId, sx, sy, armed)
      return
    }

    // Default: open editor.
    onOpen(sx, sy)
  }

  return (
    <button
      type="button"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={handleClick}
      style={{
        left: sx * cellSize,
        top: sy * cellSize,
        width: cellSize,
        height: cellSize,
      }}
      className={`absolute flex items-center justify-center overflow-hidden border text-center text-[10px] leading-tight transition-colors ${
        isSelected
          ? 'border-2 border-sky-500 bg-sky-100/70'
          : 'border-leaf-200/80 hover:bg-leaf-100/60'
      } ${active ? 'bg-leaf-100/80 font-medium text-leaf-800' : 'text-stone-400'}`}
    >
      {active ? (
        <span
          className="line-clamp-2 px-0.5"
          style={{ fontSize: Math.max(9, cellSize * 0.13) }}
        >
          {active.cropName}
          {hasMore && (
            <span className="ml-0.5 text-leaf-500">+{plantings!.length - 1}</span>
          )}
        </span>
      ) : null}
    </button>
  )
}
