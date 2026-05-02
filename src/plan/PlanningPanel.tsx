import { useEffect, useMemo, useState } from 'react'
import { useAppData } from '../data/app-data-context'
import { derivePlanningInsights } from './planningInsights'
import { GOPHER_PROTECTION_KEY, readGopherProtectionConfirmed } from './planningPreferences'

export function PlanningPanel() {
  const { beds, catalog, logsByPlanting, plantings } = useAppData()
  const [gopherProtectionConfirmed, setGopherProtectionConfirmed] = useState(readGopherProtectionConfirmed)

  useEffect(() => {
    window.localStorage.setItem(GOPHER_PROTECTION_KEY, gopherProtectionConfirmed ? 'true' : 'false')
  }, [gopherProtectionConfirmed])

  const insights = useMemo(
    () =>
      derivePlanningInsights({
        beds,
        plantings,
        catalog,
        logsByPlanting,
        gopherProtectionConfirmed,
      }),
    [beds, catalog, gopherProtectionConfirmed, logsByPlanting, plantings]
  )

  return (
    <section className="mt-6">
      <h3 className="text-xs uppercase tracking-wide text-stone-400">Planning baseline</h3>
      <div className="mt-2 space-y-4">
        <div className="rounded-xl border border-soil-200 bg-soil-50/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-medium text-soil-800">{insights.baselineLabel}</div>
              <div className="mt-1 text-xs text-soil-500">
                {insights.totalSquares} total squares · {insights.plantedSquares} planted · {insights.openSquares} open
              </div>
            </div>
            <label className="flex items-center gap-2 rounded-lg border border-soil-200 bg-white px-3 py-2 text-xs text-soil-600">
              <input
                type="checkbox"
                checked={gopherProtectionConfirmed}
                onChange={(e) => setGopherProtectionConfirmed(e.target.checked)}
              />
              Gopher protection confirmed
            </label>
          </div>
        </div>

        {insights.warnings.length > 0 && (
          <div className="space-y-2">
            {insights.warnings.map((warning) => (
              <article
                key={`${warning.title}:${warning.body}`}
                className={`rounded-xl border px-4 py-3 ${
                  warning.tone === 'danger'
                    ? 'border-red-200 bg-red-50'
                    : warning.tone === 'caution'
                    ? 'border-amber-200 bg-amber-50'
                    : 'border-soil-200 bg-white'
                }`}
              >
                <div className={`font-medium ${
                  warning.tone === 'danger'
                    ? 'text-red-700'
                    : warning.tone === 'caution'
                    ? 'text-amber-800'
                    : 'text-soil-800'
                }`}>
                  {warning.title}
                </div>
                <p className="mt-1 text-xs leading-5 text-soil-600">{warning.body}</p>
              </article>
            ))}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-soil-200">
          <table className="min-w-full border-collapse bg-white text-left text-sm">
            <thead className="bg-soil-50 text-soil-600">
              <tr>
                <th className="border-b border-soil-200 px-3 py-2.5 font-medium">Category</th>
                <th className="border-b border-soil-200 px-3 py-2.5 font-medium">Target</th>
                <th className="border-b border-soil-200 px-3 py-2.5 font-medium">Current</th>
                <th className="border-b border-soil-200 px-3 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {insights.categories.map((category) => (
                <tr key={category.key}>
                  <td className="border-t border-soil-100 px-3 py-2.5 text-soil-700">{category.label}</td>
                  <td className="border-t border-soil-100 px-3 py-2.5 font-mono text-soil-600">{category.target}</td>
                  <td className="border-t border-soil-100 px-3 py-2.5 font-mono text-soil-700">{category.current}</td>
                  <td className="border-t border-soil-100 px-3 py-2.5 text-xs text-soil-500">{category.deltaLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {insights.nextCrops.length > 0 && (
          <div className="rounded-xl border border-leaf-100 bg-leaf-50/70 p-4">
            <h4 className="font-medium text-leaf-900">Suggested next crops</h4>
            <div className="mt-3 space-y-2">
              {insights.nextCrops.map((group) => (
                <div key={group.label} className="rounded-lg bg-white px-3 py-2">
                  <div className="text-xs font-medium uppercase tracking-wide text-soil-400">{group.label}</div>
                  <div className="mt-1 text-sm text-soil-700">{group.crops.join(' · ')}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-soil-200 bg-white p-4">
          <h4 className="font-medium text-soil-800">Operational rules</h4>
          <ul className="mt-3 space-y-2 text-xs leading-5 text-soil-600">
            <li className="rounded-lg bg-soil-50 px-3 py-2">Use north-edge trellises for tomatoes, pole beans, cucumbers, cucamelons, and tall peas.</li>
            <li className="rounded-lg bg-soil-50 px-3 py-2">Treat asparagus, strawberries, chives, thyme, oregano, rosemary, and sorrel as perennial commitments rather than normal annual rotation squares.</li>
            <li className="rounded-lg bg-soil-50 px-3 py-2">Prefer deep-soak watering every 3 to 5 days in loam beds, with adjustments for seedlings, mulch, heat, and wind.</li>
            <li className="rounded-lg bg-soil-50 px-3 py-2">Use succession squares for lettuce, arugula, radish, cilantro, carrots, beets, bush beans, and scallions instead of treating the plan as static.</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
