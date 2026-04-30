import { useState } from 'react'
import { Totals } from './Totals'
import { HarvestTimeline } from './HarvestTimeline'

export function SummaryPanel() {
  const [open, setOpen] = useState(true)

  return (
    <aside
      data-print-hide
      className={`flex shrink-0 flex-col border-l border-leaf-100 bg-white transition-all ${
        open ? 'w-[420px]' : 'w-10'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 items-center border-b border-leaf-100 bg-leaf-50 px-3 text-xs font-medium text-leaf-700"
      >
        {open ? '› Summary' : '‹'}
      </button>
      {open && (
        <div className="flex-1 overflow-auto p-4 text-sm">
          <h3 className="text-xs uppercase tracking-wide text-stone-400">Totals</h3>
          <div className="mt-2">
            <Totals />
          </div>
          <h3 className="mt-6 text-xs uppercase tracking-wide text-stone-400">
            Harvest timeline (next 12 months)
          </h3>
          <div className="mt-2">
            <HarvestTimeline />
          </div>
        </div>
      )}
    </aside>
  )
}
