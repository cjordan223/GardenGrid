import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { cropsRepo } from '../db/repos/crops'
import type { Crop } from '../db/zod'

type Props = {
  /** Called with a catalog Crop, OR with `null` and a freeform name. */
  onPick: (crop: Crop | null, freeformName?: string) => void
  onCancel?: () => void
  /** Heading shown above the search box. */
  title?: string
  /** When true, the search input takes focus on mount. */
  autoFocus?: boolean
}

export function CatalogPicker({
  onPick,
  onCancel,
  title = 'Pick a crop to plant',
  autoFocus = true,
}: Props) {
  const crops = useLiveQuery(() => cropsRepo.list(), [])
  const [search, setSearch] = useState('')
  const [highlight, setHighlight] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  const filtered = useMemo(() => {
    if (!crops) return []
    const q = search.trim().toLowerCase()
    if (!q) return crops
    return crops.filter((c) => c.name.toLowerCase().includes(q))
  }, [crops, search])

  // Keep highlight valid as the filter shrinks/grows.
  useEffect(() => {
    setHighlight((h) => Math.min(h, Math.max(0, filtered.length - 1)))
  }, [filtered.length])

  const noResults = (crops?.length ?? 0) > 0 && filtered.length === 0
  const trimmed = search.trim()

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, Math.max(0, filtered.length - 1)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => Math.max(0, h - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered.length > 0) onPick(filtered[highlight])
      else if (trimmed) onPick(null, trimmed)
    } else if (e.key === 'Escape' && onCancel) {
      e.preventDefault()
      onCancel()
    }
  }

  return (
    <div className="rounded-md border border-leaf-200 bg-white">
      <div className="flex items-center gap-2 border-b border-leaf-100 bg-leaf-50/50 px-3 py-2">
        <span className="text-sm font-medium text-leaf-800">{title}</span>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="ml-auto text-xs text-stone-500 hover:text-stone-700"
          >
            Cancel
          </button>
        )}
      </div>
      <div className="p-2">
        <input
          ref={inputRef}
          type="search"
          placeholder="Search catalog or type a custom name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKey}
          className="w-full rounded border border-stone-300 px-2 py-1.5 text-sm"
        />
      </div>

      <ul className="max-h-72 overflow-auto border-t border-leaf-50">
        {filtered.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onPick(c)}
              onMouseEnter={() => setHighlight(i)}
              className={`flex w-full flex-col items-start gap-0.5 border-b border-leaf-50 px-3 py-2 text-left text-sm transition-colors ${
                i === highlight ? 'bg-leaf-100' : 'hover:bg-leaf-50'
              }`}
            >
              <div className="flex w-full items-baseline gap-2">
                <span className="font-medium text-stone-800">{c.name}</span>
                <span className="text-xs text-stone-500">
                  {c.plantsPerSq}/sq · {c.daysToMaturity}d · {c.lifecycle}
                </span>
                <span className="ml-auto text-xs text-leaf-600">🌱</span>
              </div>
              {c.notes && (
                <span className="line-clamp-1 text-xs text-stone-500">{c.notes}</span>
              )}
            </button>
          </li>
        ))}
        {noResults && (
          <li className="px-3 py-3 text-center text-xs text-stone-400">
            No crops match "{search}".
          </li>
        )}
        {(crops?.length ?? 0) === 0 && (
          <li className="px-3 py-3 text-center text-xs text-stone-400">
            Catalog is empty. Type a custom name below to plant freeform.
          </li>
        )}
      </ul>

      {trimmed && (
        <div className="border-t border-leaf-100 bg-stone-50 px-3 py-2">
          <button
            type="button"
            onClick={() => onPick(null, trimmed)}
            className="text-sm text-leaf-700 hover:underline"
          >
            + Plant "<strong>{trimmed}</strong>" as a custom crop
          </button>
        </div>
      )}
    </div>
  )
}
