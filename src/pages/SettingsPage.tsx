import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/schema'
import { exportBackup, importBackup, wipeAll } from '../db/backup'
import { gardensRepo } from '../db/repos/gardens'
import { useInstallPrompt } from '../app/useInstallPrompt'

function formatDate(ts: number) {
  return new Date(ts).toLocaleString()
}

export function SettingsPage() {
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const install = useInstallPrompt()

  useEffect(() => {
    void gardensRepo.ensureDefault()
  }, [])

  const counts = useLiveQuery(async () => {
    const [gardens, beds, plantings, crops, logEntries] = await Promise.all([
      db.gardens.count(),
      db.beds.count(),
      db.plantings.count(),
      db.crops.count(),
      db.logEntries.count(),
    ])
    return { gardens, beds, plantings, crops, logEntries }
  }, [])

  const garden = useLiveQuery(() => db.gardens.toCollection().first(), [])

  async function handleExport() {
    setError(null)
    try {
      const data = await exportBackup()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const stamp = new Date().toISOString().replace(/[:.]/g, '-')
      a.href = url
      a.download = `garden-grid-backup-${stamp}.json`
      a.click()
      URL.revokeObjectURL(url)
      setStatus(`Exported ${counts?.beds ?? 0} beds + ${counts?.plantings ?? 0} plantings.`)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  async function handleImportFile(file: File) {
    setError(null)
    try {
      const text = await file.text()
      const json = JSON.parse(text) as unknown
      await importBackup(json)
      setStatus(`Imported ${file.name}.`)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  async function handleWipe() {
    if (!confirm('Erase ALL local data? This cannot be undone.')) return
    setError(null)
    try {
      await wipeAll()
      await gardensRepo.ensureDefault()
      setStatus('All data erased; default garden recreated.')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold text-leaf-800">Settings</h1>
      <p className="mt-1 text-sm text-stone-500">
        Local-only. Everything lives in your browser's IndexedDB. Export to back up.
      </p>

      <section className="mt-6 rounded-lg border border-leaf-100 bg-white p-4">
        <h2 className="text-sm font-semibold text-stone-700">Garden</h2>
        <div className="mt-2 text-sm text-stone-600">
          {garden ? (
            <>
              <div><span className="text-stone-400">Name:</span> {garden.name}</div>
              <div><span className="text-stone-400">Updated:</span> {formatDate(garden.updatedAt)}</div>
            </>
          ) : (
            'Initialising…'
          )}
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-leaf-100 bg-white p-4">
        <h2 className="text-sm font-semibold text-stone-700">Storage</h2>
        <dl className="mt-2 grid grid-cols-2 gap-y-1 text-sm sm:grid-cols-5">
          {(['gardens', 'beds', 'plantings', 'crops', 'logEntries'] as const).map((k) => (
            <div key={k} className="flex flex-col">
              <dt className="text-xs uppercase tracking-wide text-stone-400">{k}</dt>
              <dd className="font-mono text-stone-700">{counts ? counts[k] : '…'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-4 rounded-lg border border-leaf-100 bg-white p-4">
        <h2 className="text-sm font-semibold text-stone-700">Install</h2>
        <p className="mt-1 text-xs text-stone-500">
          Install as a standalone app to get an icon in the dock and full offline access.
        </p>
        <div className="mt-3">
          {install.installed ? (
            <span className="inline-block rounded-md bg-leaf-100 px-3 py-2 text-sm text-leaf-800">
              ✓ Running as installed app
            </span>
          ) : install.canInstall ? (
            <button
              type="button"
              onClick={() => void install.prompt()}
              className="rounded-md bg-leaf-600 px-3 py-2 text-sm font-medium text-white hover:bg-leaf-700"
            >
              Install Garden Grid
            </button>
          ) : (
            <span className="text-xs text-stone-500">
              Use your browser's address-bar install icon (Chrome/Edge), or Add to Home Screen on iOS
              Safari.
            </span>
          )}
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-leaf-100 bg-white p-4">
        <h2 className="text-sm font-semibold text-stone-700">Backup</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="rounded-md bg-leaf-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-leaf-700"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="rounded-md border border-leaf-300 bg-white px-3 py-2 text-sm font-medium text-leaf-700 hover:bg-leaf-50"
          >
            Import JSON…
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void handleImportFile(f)
              e.target.value = ''
            }}
          />
          <button
            type="button"
            onClick={handleWipe}
            className="ml-auto rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Erase all data
          </button>
        </div>
      </section>

      {(status || error) && (
        <div
          className={`mt-4 rounded-md border p-3 text-sm ${
            error
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-leaf-200 bg-leaf-50 text-leaf-800'
          }`}
        >
          {error ?? status}
        </div>
      )}

      <p className="mt-6 text-center text-[10px] uppercase tracking-wide text-stone-400">
        Build {__BUILD_TIME__}
      </p>
    </div>
  )
}
