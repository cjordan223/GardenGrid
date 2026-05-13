import { lazy } from 'react'

export const AuthPageLazy = lazy(() =>
  import('../pages/AuthPage').then((module) => ({ default: module.AuthPage }))
)

export const AuthCallbackPageLazy = lazy(() =>
  import('../pages/AuthCallbackPage').then((module) => ({
    default: module.AuthCallbackPage,
  }))
)

export const PlanPageLazy = lazy(() =>
  import('../pages/PlanPage').then((module) => ({ default: module.PlanPage }))
)

export const CalendarPageLazy = lazy(() =>
  import('../pages/CalendarPage').then((module) => ({ default: module.CalendarPage }))
)

export const CatalogPageLazy = lazy(() =>
  import('../pages/CatalogPage').then((module) => ({ default: module.CatalogPage }))
)

export const SettingsPageLazy = lazy(() =>
  import('../pages/SettingsPage').then((module) => ({ default: module.SettingsPage }))
)

export const CentralCoastGuidePageLazy = lazy(() =>
  import('../pages/CentralCoastGuidePage').then((module) => ({
    default: module.CentralCoastGuidePage,
  }))
)
