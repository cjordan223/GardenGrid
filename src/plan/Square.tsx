import { useAppData } from '../data/app-data-context'
import { plantCropInSquare } from './plantingActions'
import { squareKey, usePlanStore } from './planStore'
import { deriveSquareDisplay, type SquareTone } from './squareDisplay'

type Props = {
  bedId: string
  sx: number
  sy: number
  cellSize: number
  onOpen: (sx: number, sy: number) => void
}

export function Square({ bedId, sx, sy, cellSize, onOpen }: Props) {
  const { catalog, logsByPlanting, plantingsBySquare, savePlanting } = useAppData()
  const plantings = plantingsBySquare.get(squareKey(bedId, sx, sy)) ?? []
  const display = deriveSquareDisplay({ plantings, catalog, logsByPlanting })
  const active = display.activePlanting
  const bedViewMode = usePlanStore((s) => s.bedViewMode)

  const armed = usePlanStore((s) => s.armedCrop)
  const isSelected = usePlanStore((s) => s.selectedSquares.has(squareKey(bedId, sx, sy)))
  const toggleSquare = usePlanStore((s) => s.toggleSquare)
  const rangeSelect = usePlanStore((s) => s.rangeSelectInBed)

  function handleClick(e: React.MouseEvent) {
    e.stopPropagation()
    const key = squareKey(bedId, sx, sy)

    if (e.shiftKey) {
      rangeSelect(key)
      return
    }
    if (e.metaKey || e.ctrlKey) {
      toggleSquare(key)
      return
    }
    if (armed && !active) {
      void plantCropInSquare(plantingsBySquare, savePlanting, bedId, sx, sy, armed)
      return
    }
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
      className={`absolute overflow-hidden border text-center text-[10px] leading-tight transition-colors ${
        isSelected
          ? 'border-2 border-terra-400 bg-terra-100/70'
          : 'border-soil-200/80 hover:bg-leaf-50/60'
      } ${active ? 'font-medium text-leaf-800' : 'text-soil-300'} ${
        active && bedViewMode === 'visual' ? 'bg-gradient-to-br from-leaf-50 via-leaf-100/90 to-leaf-200/70' : ''
      } ${active && bedViewMode === 'info' ? infoToneClass(display.info?.tone) : ''}`}
    >
      {active ? bedViewMode === 'info' ? <InfoSquare display={display} cellSize={cellSize} /> : <VisualSquare display={display} cellSize={cellSize} /> : null}
    </button>
  )
}

function VisualSquare({ display, cellSize }: { display: ReturnType<typeof deriveSquareDisplay>; cellSize: number }) {
  const showName = cellSize >= 64
  const showBadge = display.queuedCount > 0

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-1 py-1">
      <span
        aria-hidden="true"
        className="leading-none drop-shadow-sm"
        style={{ fontSize: Math.max(18, Math.min(cellSize * 0.44, 36)) }}
      >
        {display.cropToken}
      </span>
      {showName ? (
        <span className="mt-1 line-clamp-2 px-0.5 text-center leading-tight" style={{ fontSize: Math.max(9, cellSize * 0.12) }}>
          {display.cropName}
        </span>
      ) : null}
      {showBadge ? (
        <span className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-leaf-700 shadow-sm">
          +{display.queuedCount}
        </span>
      ) : null}
    </div>
  )
}

function InfoSquare({ display, cellSize }: { display: ReturnType<typeof deriveSquareDisplay>; cellSize: number }) {
  const showSecondary = cellSize >= 80

  return (
    <div className="flex h-full w-full flex-col justify-between p-1.5 text-left">
      <div className="flex items-start justify-between gap-1">
        <span className="min-w-0 truncate text-[10px] font-semibold text-leaf-900">{display.cropName}</span>
        {display.queuedCount > 0 ? (
          <span className="shrink-0 rounded-full bg-white/85 px-1.5 py-0.5 text-[9px] font-semibold text-leaf-700">
            +{display.queuedCount}
          </span>
        ) : null}
      </div>
      <div className="min-w-0">
        <div className="line-clamp-2 text-[10px] font-semibold leading-tight text-leaf-900">{display.info?.primary}</div>
        {showSecondary && display.info?.secondary ? (
          <div className="mt-1 truncate text-[9px] text-leaf-700/80">{display.info.secondary}</div>
        ) : null}
      </div>
    </div>
  )
}

function infoToneClass(tone?: SquareTone) {
  switch (tone) {
    case 'accent':
      return 'bg-sky-100/80 text-sky-900'
    case 'ready':
      return 'bg-amber-100/90 text-amber-950'
    case 'care':
      return 'bg-cyan-100/85 text-cyan-950'
    default:
      return 'bg-leaf-100/85 text-leaf-900'
  }
}
