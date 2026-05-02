import { Link } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'

const FOREST = '#1C2A1C'

export function LandingPage() {
  const { user } = useAuth()

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-soil-50 text-soil-800">
      {/* Header */}
      <header
        className="flex shrink-0 items-center justify-between px-8 py-4"
        style={{ borderBottom: '1px solid #E2D5C1' }}
      >
        <div>
          <div className="font-display text-xl font-semibold" style={{ color: FOREST }}>
            Garden Grid
          </div>
          <div className="text-xs text-soil-400">Square foot garden planner</div>
        </div>
        <div>
          {user ? (
            <Link
              to="/app/plan"
              className="rounded-lg bg-terra-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-terra-600"
            >
              Open planner
            </Link>
          ) : (
            <Link
              to="/auth"
              className="rounded-lg border border-soil-300 bg-white px-4 py-2 text-sm font-medium text-soil-700 transition-colors hover:bg-soil-50"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      {/* Main — fills remaining height, no scroll */}
      <main className="flex flex-1 items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-8 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Hero copy */}
          <section>
            <p className="inline-flex items-center rounded-full border border-leaf-300 bg-white px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-leaf-700">
              Square foot garden planning
            </p>
            <h1
              className="font-display mt-5 text-5xl font-semibold leading-tight tracking-tight"
              style={{ color: FOREST }}
            >
              Plan your garden.<br />
              <em className="not-italic text-terra-600">Tend what you grow.</em>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-soil-500">
              A private workspace with a saved layout, derived care schedule, starter crop library,
              and custom crop catalog. No spreadsheets. No shared device state.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to={user ? '/app/plan' : '/auth'}
                className="rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors hover:opacity-90"
                style={{ background: FOREST }}
              >
                {user ? 'Go to your garden' : 'Start with a magic link'}
              </Link>
            </div>
          </section>

          {/* Garden preview card */}
          <section className="rounded-2xl border border-soil-200 bg-white p-5 shadow-lg shadow-soil-900/5">
            <div className="rounded-xl border border-soil-100 bg-soil-50 p-4">
              <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-widest text-soil-400">
                <span>Planner preview</span>
                <span>Private per account</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {Array.from({ length: 16 }).map((_, index) => (
                  <div
                    key={index}
                    className={`aspect-square rounded border text-[10px] font-medium flex items-center justify-center ${
                      index % 5 === 0
                        ? 'border-leaf-400 bg-leaf-100 text-leaf-800'
                        : index % 3 === 0
                        ? 'border-terra-300 bg-terra-50 text-terra-800'
                        : 'border-soil-200 bg-white text-soil-300'
                    }`}
                  >
                    {index % 5 === 0 ? 'Tomato' : index % 3 === 0 ? 'Lettuce' : ''}
                  </div>
                ))}
              </div>
            </div>

            <dl className="mt-4 grid gap-2 text-sm">
              {[
                { title: 'Saved layouts', desc: 'Each account keeps its own bed placement and planting sequence.' },
                { title: 'Derived schedule', desc: 'Watering, fertilizing, and harvest reminders from live data.' },
                { title: 'Starter + custom crops', desc: '49-crop starter catalog plus private custom crops per account.' },
              ].map(({ title, desc }) => (
                <div key={title} className="rounded-xl border border-soil-100 bg-soil-50/60 px-4 py-3">
                  <dt className="font-medium text-soil-800">{title}</dt>
                  <dd className="mt-0.5 text-xs text-soil-500">{desc}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
    </div>
  )
}
