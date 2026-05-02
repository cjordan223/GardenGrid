import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './auth-context'

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const { loading, user } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="rounded-lg border border-leaf-100 bg-white px-4 py-3 text-sm text-stone-500 shadow-sm">
          Restoring session...
        </div>
      </div>
    )
  }

  if (!user) {
    const next = `${location.pathname}${location.search}${location.hash}`
    return <Navigate to={`/auth?next=${encodeURIComponent(next)}`} replace />
  }

  return <>{children}</>
}
