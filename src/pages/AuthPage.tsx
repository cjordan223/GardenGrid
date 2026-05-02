import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'

const FOREST = '#1C2A1C'

export function AuthPage() {
  const [searchParams] = useSearchParams()
  const { user, signInWithOtp } = useAuth()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={searchParams.get('next') || '/app/plan'} replace />
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setStatus(null)
    try {
      await signInWithOtp(email.trim(), searchParams.get('next') || '/app/plan')
      setStatus('Check your email for the sign-in link.')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-soil-50 px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="font-display text-2xl font-semibold" style={{ color: FOREST }}>Garden Grid</div>
          <p className="mt-1.5 text-sm text-soil-400">Sign in to your garden workspace</p>
        </div>

        <div className="rounded-2xl border border-soil-200 bg-white p-6 shadow-sm shadow-soil-900/5">
          <h1 className="text-base font-semibold text-soil-800">Welcome back</h1>
          <p className="mt-1 text-sm text-soil-400">
            We&apos;ll email you a magic link — no password to manage.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-xs uppercase tracking-wide text-soil-400">Email address</span>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border border-soil-200 px-3 py-2.5 text-sm text-soil-800 transition-colors focus:border-leaf-400 focus:outline-none"
                placeholder="you@example.com"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: FOREST }}
            >
              {submitting ? 'Sending link...' : 'Email me a sign-in link'}
            </button>
          </form>

          {(status || error) && (
            <div
              className={`mt-4 rounded-lg border px-3.5 py-3 text-sm ${
                error
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-leaf-200 bg-leaf-50 text-leaf-800'
              }`}
            >
              {error ?? status}
            </div>
          )}
        </div>

        <div className="mt-5 text-center text-sm text-soil-400">
          <Link to="/" className="text-leaf-600 hover:underline">
            Back to the home page
          </Link>
        </div>
      </div>
    </div>
  )
}
