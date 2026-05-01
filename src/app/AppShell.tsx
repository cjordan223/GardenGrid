import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { gardensRepo } from '../db/repos/gardens'
import { seedStarterCropsIfEmpty } from '../db/seed'
import { cleanupOrphans } from '../db/cleanup'

const navItems = [
  { to: '/plan', label: 'Plan', icon: '🌱' },
  { to: '/calendar', label: 'Calendar', icon: '📅' },
  { to: '/catalog', label: 'Catalog', icon: '📖' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
]

export function AppShell() {
  useEffect(() => {
    void gardensRepo.ensureDefault()
    void seedStarterCropsIfEmpty()
    void cleanupOrphans().then((r) => {
      if (r.plantings || r.logs) {
        console.log(
          `[garden-grid] cleaned ${r.plantings} orphan planting(s), ${r.logs} orphan log(s)`
        )
      }
    })
  }, [])

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <aside data-print-hide className="hidden w-56 shrink-0 flex-col border-r border-leaf-100 bg-leaf-50 p-3 sm:flex">
        <div className="mb-6 px-2">
          <div className="text-lg font-semibold text-leaf-700">Garden Grid</div>
          <div className="text-xs text-leaf-600">Plan · Maintain · Harvest</div>
        </div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-leaf-200 font-medium text-leaf-800'
                    : 'text-leaf-700 hover:bg-leaf-100'
                }`
              }
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <nav data-print-hide className="flex w-full items-center justify-around border-b border-leaf-100 bg-leaf-50 sm:hidden">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs ${
                isActive ? 'font-medium text-leaf-800' : 'text-leaf-600'
              }`
            }
          >
            <span aria-hidden className="text-base">
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
