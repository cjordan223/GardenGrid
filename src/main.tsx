import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import { AppShell } from './app/AppShell'
import {
  AuthCallbackPageLazy,
  AuthPageLazy,
  CalendarPageLazy,
  CatalogPageLazy,
  CentralCoastGuidePageLazy,
  PlanPageLazy,
  SettingsPageLazy,
} from './app/lazyRoutes'
import { AppRouteBoundary, FullPageRouteBoundary } from './app/routeSuspense'
import { LandingPage } from './pages/LandingPage'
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
  {
    path: '/auth',
    element: (
      <FullPageRouteBoundary>
        <AuthPageLazy />
      </FullPageRouteBoundary>
    ),
  },
  {
    path: '/auth/callback',
    element: (
      <FullPageRouteBoundary>
        <AuthCallbackPageLazy />
      </FullPageRouteBoundary>
    ),
  },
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
      {
        path: 'plan',
        element: (
          <AppRouteBoundary>
            <PlanPageLazy />
          </AppRouteBoundary>
        ),
      },
      {
        path: 'calendar',
        element: (
          <AppRouteBoundary>
            <CalendarPageLazy />
          </AppRouteBoundary>
        ),
      },
      {
        path: 'catalog',
        element: (
          <AppRouteBoundary>
            <CatalogPageLazy />
          </AppRouteBoundary>
        ),
      },
      {
        path: 'settings',
        element: (
          <AppRouteBoundary>
            <SettingsPageLazy />
          </AppRouteBoundary>
        ),
      },
      {
        path: 'guide/central-coast',
        element: (
          <AppRouteBoundary>
            <CentralCoastGuidePageLazy />
          </AppRouteBoundary>
        ),
      },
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
