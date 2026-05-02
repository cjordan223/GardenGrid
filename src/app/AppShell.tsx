import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'
import { useAppData } from '../data/app-data-context'
import { usePlanStore } from '../plan/planStore'

function IconGrid() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="5" height="5" rx="1"/>
      <rect x="9" y="2" width="5" height="5" rx="1"/>
      <rect x="2" y="9" width="5" height="5" rx="1"/>
      <rect x="9" y="9" width="5" height="5" rx="1"/>
    </svg>
  )
}

function IconCalendar() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="12" height="11" rx="1.5"/>
      <path d="M5 1.5v3M11 1.5v3M2 7h12"/>
    </svg>
  )
}

function IconBook() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 2.5C5 2 7 3 8 4.5 9 3 11 2 13 2.5V12.5C11 12 9 13 8 14.5 7 13 5 12 3 12.5V2.5Z"/>
      <path d="M8 4.5v10"/>
    </svg>
  )
}

function IconSliders() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="2" y1="4.5" x2="14" y2="4.5"/>
      <line x1="2" y1="8" x2="14" y2="8"/>
      <line x1="2" y1="11.5" x2="14" y2="11.5"/>
      <circle cx="5" cy="4.5" r="1.75" fill="currentColor" stroke="none"/>
      <circle cx="10.5" cy="8" r="1.75" fill="currentColor" stroke="none"/>
      <circle cx="7" cy="11.5" r="1.75" fill="currentColor" stroke="none"/>
    </svg>
  )
}

const navItems = [
  { to: '/app/plan', label: 'Plan', Icon: IconGrid },
  { to: '/app/calendar', label: 'Calendar', Icon: IconCalendar },
  { to: '/app/catalog', label: 'Catalog', Icon: IconBook },
  { to: '/app/settings', label: 'Settings', Icon: IconSliders },
]

const FOREST = '#1C2A1C'

export function AppShell() {
  const { user } = useAuth()
  const { garden, loading, error, profile } = useAppData()
  const setZoom = usePlanStore((s) => s.setZoom)
  const setBedViewMode = usePlanStore((s) => s.setBedViewMode)

  useEffect(() => {
    if (!garden) return
    setZoom(garden.zoomLevel)
    setBedViewMode(garden.bedViewMode)
  }, [garden, setBedViewMode, setZoom])

  const title = profile?.displayName || user?.email || 'Garden Grid'

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        data-print-hide
        className="hidden w-52 shrink-0 flex-col sm:flex"
        style={{ background: FOREST }}
      >
        <div className="px-5 pt-7 pb-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="font-display text-xl font-semibold text-white tracking-tight">Garden Grid</div>
          <div className="mt-1 text-xs truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>{title}</div>
        </div>

        <nav className="flex flex-col gap-0.5 p-3 flex-1">
          {navItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
                  isActive
                    ? 'font-medium'
                    : 'hover:bg-white/5'
                }`
              }
              style={({ isActive }) => isActive
                ? { background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.95)' }
                : { color: 'rgba(255,255,255,0.5)' }
              }
            >
              {({ isActive }) => (
                <>
                  <span style={isActive ? { color: '#CE6C46' } : {}}>
                    <Icon />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-5 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="text-[10px] uppercase tracking-widest text-center" style={{ color: 'rgba(255,255,255,0.18)' }}>
            Square Foot Garden
          </div>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav
        data-print-hide
        className="fixed bottom-0 left-0 right-0 z-20 flex w-full items-center border-t border-soil-200 bg-white sm:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {navItems.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-3 text-[11px] transition-colors ${
                isActive ? 'text-terra-600 font-medium' : 'text-soil-400'
              }`
            }
          >
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>

      <main className="flex-1 overflow-auto pb-16 sm:pb-0">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <div className="rounded-xl border border-soil-200 bg-white px-6 py-4 text-sm text-soil-500 shadow-sm">
              Loading your garden...
            </div>
          </div>
        ) : error ? (
          <div className="flex h-full items-center justify-center p-6">
            <div className="max-w-lg rounded-xl border border-red-200 bg-white p-5 text-sm shadow-sm">
              <h1 className="font-display text-base font-semibold text-red-700">Unable to load your garden</h1>
              <p className="mt-2 text-soil-600">{error.message}</p>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  )
}
