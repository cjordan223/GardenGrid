import { Suspense } from 'react'

function FullPageRouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-soil-50 p-6">
      <div className="rounded-xl border border-soil-200 bg-white px-6 py-4 text-sm text-soil-500 shadow-sm">
        Loading page...
      </div>
    </div>
  )
}

function AppRouteFallback() {
  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <div className="rounded-xl border border-soil-200 bg-white px-6 py-4 text-sm text-soil-500 shadow-sm">
        Loading section...
      </div>
    </div>
  )
}

export function FullPageRouteBoundary({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<FullPageRouteFallback />}>{children}</Suspense>
}

export function AppRouteBoundary({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<AppRouteFallback />}>{children}</Suspense>
}
