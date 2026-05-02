import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import { AppShell } from './app/AppShell'
import { PlanPage } from './pages/PlanPage'
import { CalendarPage } from './pages/CalendarPage'
import { CatalogPage } from './pages/CatalogPage'
import { SettingsPage } from './pages/SettingsPage'
import { LandingPage } from './pages/LandingPage'
import { AuthPage } from './pages/AuthPage'
import { AuthCallbackPage } from './pages/AuthCallbackPage'
import { CentralCoastGuidePage } from './pages/CentralCoastGuidePage'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAuth } from './auth/RequireAuth'
import { AppDataProvider } from './data/AppDataProvider'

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

const queryClient = new QueryClient()

const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/auth', element: <AuthPage /> },
  { path: '/auth/callback', element: <AuthCallbackPage /> },
  {
    path: '/app',
    element: (
      <RequireAuth>
        <AppDataProvider>
          <AppShell />
        </AppDataProvider>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/app/plan" replace /> },
      { path: 'plan', element: <PlanPage /> },
      { path: 'calendar', element: <CalendarPage /> },
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'guide/central-coast', element: <CentralCoastGuidePage /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>
)
