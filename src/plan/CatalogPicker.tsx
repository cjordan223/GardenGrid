import { useEffect, useMemo, useRef, useState } from 'react'
import { useAppData } from '../data/app-data-context'
import type { CatalogCrop } from '../data/zod'

type Props = {
  onPick: (crop: CatalogCrop | null, freeformName?: string) => void
  onCancel?: () => void
  title?: string
  autoFocus?: boolean
}

export function CatalogPicker({
  onPick,
  onCancel,
  title = 'Pick a crop to plant',
  autoFocus = true,
}: Props) {
  const { catalog } = useAppData()
  const [search, setSearch] = useState('')
  const [highlight, setHighlight] = useState(0)
  const [prevSearch, setPrevSearch] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  if (search !== prevSearch) {
    setPrevSearch(search)
    setHighlight(0)
  }

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return catalog
    return catalog.filter((crop) => crop.name.toLowerCase().includes(q))
  }, [catalog, search])

  const noResults = catalog.length > 0 && filtered.length === 0
  const trimmed = search.trim()

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, Math.max(0, filtered.length - 1)))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => Math.max(0, h - 1))
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered.length > 0) onPick(filtered[highlight])
      else if (trimmed) onPick(null, trimmed)
      return
    }
    if (e.key === 'Escape' && onCancel) {
      e.preventDefault()
      onCancel()
    }
  }

  return (
    <div className="rounded-xl border border-soil-200 bg-white overflow-hidden">
      <div className="flex items-center gap-2 border-b border-soil-100 bg-soil-50/60 px-4 py-3">
        <span className="text-sm font-medium text-soil-800">{title}</span>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="ml-auto text-xs text-soil-400 transition-colors hover:text-soil-600"
          >
            Cancel
          </button>
        )}
      </div>
      <div className="p-3">
        <input
          ref={inputRef}
          type="search"
          placeholder="Search catalog or type a custom name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKey}
          className="w-full rounded-lg border border-soil-200 px-3 py-2 text-sm text-soil-800 placeholder:text-soil-400 focus:border-leaf-400 focus:outline-none"
        />
      </div>

      <ul className="max-h-72 overflow-auto border-t border-soil-100">
        {filtered.map((crop, index) => (
          <li key={crop.id}>
            <button
              type="button"
              onClick={() => onPick(crop)}
              onMouseEnter={() => setHighlight(index)}
              className={`flex w-full flex-col items-start gap-0.5 border-b border-soil-50 px-4 py-2.5 text-left text-sm transition-colors ${
                index === highlight ? 'bg-leaf-50' : 'hover:bg-soil-50/60'
              }`}
            >
              <div className="flex w-full items-baseline gap-2">
                <span className="font-medium text-soil-800">{crop.name}</span>
                <span className="text-xs text-soil-400">
                  {crop.plantsPerSq}/sq · {crop.daysToMaturity}d · {crop.lifecycle}
                </span>
              </div>
              {crop.notes && <span className="line-clamp-1 text-xs text-soil-400">{crop.notes}</span>}
            </button>
          </li>
        ))}
        {noResults && (
          <li className="px-4 py-4 text-center text-xs text-soil-400">No crops match &ldquo;{search}&rdquo;</li>
        )}
        {catalog.length === 0 && (
          <li className="px-4 py-4 text-center text-xs text-soil-400">
            Catalog is empty — type a custom name to plant freeform.
          </li>
        )}
      </ul>

      {trimmed && (
        <div className="border-t border-soil-100 bg-soil-50/60 px-4 py-2.5">
          <button
            type="button"
            onClick={() => onPick(null, trimmed)}
            className="text-sm text-leaf-600 transition-colors hover:text-leaf-800 hover:underline"
          >
            + Plant &ldquo;{trimmed}&rdquo; as a custom crop
          </button>
        </div>
      )}
    </div>
  )
}
