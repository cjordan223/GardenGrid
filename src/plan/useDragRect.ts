import { useCallback, useRef, useState } from 'react'

export type CellRect = { x: number; y: number; w: number; h: number }

type Args = {
  cellSize: number
  onCommit: (rect: CellRect) => void
}

/**
 * Drag-rectangle gesture in cell coordinates. Bind the returned handler
 * to a `pointerdown` on the empty surface; the hook will install
 * window-level move/up listeners until the gesture ends.
 */
export function useDragRect({ cellSize, onCommit }: Args) {
  const [rect, setRect] = useState<CellRect | null>(null)
  const startCell = useRef<{ x: number; y: number } | null>(null)
  const surfaceRef = useRef<HTMLElement | null>(null)

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return
      // Only start on the bare surface itself, not on a child element.
      if (e.target !== e.currentTarget) return
      e.preventDefault()
      const surface = e.currentTarget
      surfaceRef.current = surface
      surface.setPointerCapture(e.pointerId)
      const bbox = surface.getBoundingClientRect()
      const cx = Math.floor((e.clientX - bbox.left) / cellSize)
      const cy = Math.floor((e.clientY - bbox.top) / cellSize)
      startCell.current = { x: cx, y: cy }
      setRect({ x: cx, y: cy, w: 1, h: 1 })

      const onMove = (ev: PointerEvent) => {
        if (!startCell.current || !surfaceRef.current) return
        const b = surfaceRef.current.getBoundingClientRect()
        const ex = Math.floor((ev.clientX - b.left) / cellSize)
        const ey = Math.floor((ev.clientY - b.top) / cellSize)
        const x = Math.min(startCell.current.x, ex)
        const y = Math.min(startCell.current.y, ey)
        const w = Math.abs(ex - startCell.current.x) + 1
        const h = Math.abs(ey - startCell.current.y) + 1
        setRect({ x, y, w: Math.min(w, 20), h: Math.min(h, 20) })
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onUp)
        try {
          surface.releasePointerCapture(e.pointerId)
        } catch {
          /* already released */
        }
        setRect((current) => {
          if (current && current.w >= 1 && current.h >= 1) onCommit(current)
          return null
        })
        startCell.current = null
        surfaceRef.current = null
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
    },
    [cellSize, onCommit]
  )

  return { rect, onPointerDown }
}
