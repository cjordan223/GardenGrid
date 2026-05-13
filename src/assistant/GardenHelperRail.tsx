import { Suspense, lazy, useState } from 'react'

const GardenHelperPanel = lazy(() =>
  import('./GardenHelperPanel').then((module) => ({
    default: module.GardenHelperPanel,
  }))
)

export function GardenHelperRail() {
  const [open, setOpen] = useState(true)

  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-leaf-100 bg-white transition-all ${
        open ? 'w-[380px]' : 'w-10'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 items-center justify-between border-b border-leaf-100 bg-leaf-50 px-3 text-xs font-medium text-leaf-700"
      >
        {open ? (
          <>
            <span>Garden helper</span>
            <span aria-hidden="true">‹</span>
          </>
        ) : (
          <span aria-hidden="true">›</span>
        )}
      </button>
      {open && (
        <div className="flex-1 overflow-auto p-4 text-sm">
          <Suspense
            fallback={
              <div className="rounded-xl border border-soil-200 bg-soil-50/60 px-4 py-3 text-sm text-soil-500">
                Loading helper...
              </div>
            }
          >
            <GardenHelperPanel className="" />
          </Suspense>
        </div>
      )}
    </aside>
  )
}
