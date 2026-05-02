import { useState, type ReactNode } from 'react'
import { Totals } from './Totals'
import { HarvestTimeline } from './HarvestTimeline'
import { PlanningPanel } from './PlanningPanel'

type Props = {
  detail?: ReactNode
}

export function SummaryPanel({ detail }: Props) {
  const [open, setOpen] = useState(true)
  const showingDetail = detail != null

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
        {open ? `› ${showingDetail ? 'Square' : 'Summary'}` : '‹'}
      </button>
      {open && (
        <div className="flex-1 overflow-auto p-4 text-sm">
          {showingDetail ? (
            detail
          ) : (
            <>
              <h3 className="text-xs uppercase tracking-wide text-stone-400">Totals</h3>
              <div className="mt-2">
                <Totals />
              </div>
              <PlanningPanel />
              <h3 className="mt-6 text-xs uppercase tracking-wide text-stone-400">
                Harvest timeline (next 12 months)
              </h3>
              <div className="mt-2">
                <HarvestTimeline />
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  )
}
