import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import './index.css'
import { AppShell } from './app/AppShell'
import { PlanPage } from './pages/PlanPage'
import { CalendarPage } from './pages/CalendarPage'
import { CatalogPage } from './pages/CatalogPage'
import { SettingsPage } from './pages/SettingsPage'

// When the service worker takes over with a new bundle, reload the page so
// the user is actually running the latest code instead of the cached one.
// Skip the reload on first registration (no previous controller to replace).
if ('serviceWorker' in navigator) {
  let hadController = !!navigator.serviceWorker.controller
  let reloading = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return
    if (!hadController) {
      hadController = true
      return
    }
    reloading = true
    window.location.reload()
  })
}

console.info(`[garden-grid] build ${__BUILD_TIME__}`)

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/plan" replace /> },
      { path: 'plan', element: <PlanPage /> },
      { path: 'calendar', element: <CalendarPage /> },
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
