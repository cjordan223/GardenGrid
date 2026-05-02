import { Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const { loading, user } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <div className="rounded-lg border border-leaf-100 bg-white px-4 py-3 text-sm text-stone-500 shadow-sm">
          Completing sign-in...
        </div>
      </div>
    )
  }

  if (user) {
    return <Navigate to={searchParams.get('next') || '/app/plan'} replace />
  }

  return <Navigate to="/auth" replace />
}
