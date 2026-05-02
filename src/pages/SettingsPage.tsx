import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'
import { useAppData } from '../data/app-data-context'
import { useInstallPrompt } from '../app/useInstallPrompt'

function formatDate(timestamp: string) {
  return new Date(timestamp).toLocaleString()
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-soil-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-soil-700">{title}</h2>
      {children}
    </section>
  )
}

export function SettingsPage() {
  const { signOut } = useAuth()
  const { beds, garden, logs, plantings, profile, saveProfile, userCrops } = useAppData()
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const install = useInstallPrompt()

  const counts = useMemo(
    () => ({
      gardens: garden ? 1 : 0,
      beds: beds.length,
      plantings: plantings.length,
      crops: userCrops.length,
      logEntries: logs.length,
    }),
    [beds.length, garden, logs.length, plantings.length, userCrops.length]
  )

  async function handleProfileSave(displayName: string, avatarUrl: string) {
    if (!profile) return
    setError(null)
    try {
      await saveProfile({
        ...profile,
        displayName: displayName.trim(),
        avatarUrl: avatarUrl.trim() || null,
      })
      setStatus('Profile saved.')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  async function handleSignOut() {
    setError(null)
    try {
      await signOut()
      setStatus('Signed out.')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const inputClass = 'rounded-lg border border-soil-200 bg-white px-3 py-2 text-sm text-soil-800 transition-colors focus:border-leaf-400 focus:outline-none'

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="font-display text-2xl font-semibold text-leaf-800">Settings</h1>
      <p className="mt-1.5 text-sm text-soil-400">Manage your account and garden workspace.</p>

      <div className="mt-6 space-y-4">
        <Section title="Profile">
          <ProfileSection
            key={`${profile?.id ?? 'profile'}:${profile?.updatedAt ?? 'new'}`}
            profile={profile}
            inputClass={inputClass}
            onSave={handleProfileSave}
            onSignOut={handleSignOut}
          />
        </Section>

        <Section title="Garden">
          <div className="mt-2.5 text-sm text-soil-600">
            {garden ? (
              <div className="space-y-1">
                <div>
                  <span className="text-soil-400">Name: </span>
                  {garden.name}
                </div>
                <div>
                  <span className="text-soil-400">Updated: </span>
                  {formatDate(garden.updatedAt)}
                </div>
              </div>
            ) : (
              <span className="text-soil-400">Loading...</span>
            )}
          </div>
        </Section>

        <Section title="Workspace Summary">
          <dl className="mt-3 grid grid-cols-2 gap-y-3 sm:grid-cols-5">
            {(['gardens', 'beds', 'plantings', 'crops', 'logEntries'] as const).map((key) => (
              <div key={key} className="flex flex-col">
                <dt className="text-xs uppercase tracking-wide text-soil-400">{key}</dt>
                <dd className="mt-0.5 font-mono text-lg font-medium text-soil-700">{counts[key]}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Central Coast Guide">
          <p className="mt-1.5 text-sm leading-6 text-soil-600">
            Reference material for the Halcyon Road corridor near Arroyo Grande Village, including site-specific climate, soil behavior, planting context, and square foot gardening notes.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/app/guide/central-coast"
              className="rounded-lg bg-leaf-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-leaf-800"
            >
              Open guide
            </Link>
          </div>
        </Section>

        <Section title="Garden Helper Runtime">
          <p className="mt-1.5 text-sm leading-6 text-soil-600">
            The helper chat on the Plan page is tuned for a local OpenAI-compatible endpoint running on your Mac mini.
            Based on the current hardware profile, the primary recommendation is <span className="font-medium text-soil-700">Ollama + <code>qwen3:30b</code></span>:
            strong text reasoning, strong tool-style behavior, and a model size that fits comfortably inside 64 GB unified memory.
          </p>
          <div className="mt-4 space-y-3 text-sm text-soil-600">
            <div className="rounded-lg border border-soil-200 bg-soil-50 px-4 py-3">
              <div className="font-medium text-soil-800">Recommended defaults</div>
              <div className="mt-2 space-y-1 font-mono text-xs text-soil-500">
                <div>VITE_GARDEN_HELPER_BASE_URL=http://192.168.1.19:11434/v1</div>
                <div>VITE_GARDEN_HELPER_MODEL=qwen3:30b</div>
                <div>VITE_GARDEN_HELPER_API_KEY=ollama</div>
              </div>
            </div>
            <div className="rounded-lg bg-white px-4 py-3">
              <div className="font-medium text-soil-800">Why this model</div>
              <p className="mt-1.5 text-xs leading-5 text-soil-500">
                For this app, text quality, instruction-following, and future tool-calling matter more than image input. <code>qwen3:30b</code> is the best fit for a plan-aware garden assistant on this Mac mini. If you later want image-first diagnostics for leaf or pest photos, the next fallback to test is <code>mistral-small3.1</code> or <code>gemma3:27b</code>.
              </p>
            </div>
            <div className="rounded-lg bg-white px-4 py-3">
              <div className="font-medium text-soil-800">Run locally</div>
              <p className="mt-1.5 text-xs leading-5 text-soil-500">
                The Plan page helper calls the Mac mini runtime directly from the browser. Set the
                <code> VITE_GARDEN_HELPER_* </code> values in your local env so the MacBook browser targets the
                remote Ollama host instead of a local proxy hop.
              </p>
            </div>
          </div>
        </Section>

        <Section title="Install App">
          <p className="mt-1.5 text-xs text-soil-400">
            Install as a standalone app for an icon in your dock and faster garden access.
          </p>
          <div className="mt-3">
            {install.installed ? (
              <span className="inline-block rounded-lg bg-leaf-100 px-4 py-2 text-sm font-medium text-leaf-800">
                Running as installed app
              </span>
            ) : install.canInstall ? (
              <button
                type="button"
                onClick={() => void install.prompt()}
                className="rounded-lg bg-terra-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-terra-600"
              >
                Install Garden Grid
              </button>
            ) : (
              <span className="text-xs text-soil-400">
                Use your browser&apos;s address-bar install icon (Chrome/Edge), or Add to Home Screen on iOS Safari.
              </span>
            )}
          </div>
        </Section>
      </div>

      {(status || error) && (
        <div
          className={`mt-4 rounded-lg border p-3.5 text-sm ${
            error
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-leaf-200 bg-leaf-50 text-leaf-800'
          }`}
        >
          {error ?? status}
        </div>
      )}

      <p className="mt-8 text-center text-[10px] uppercase tracking-widest text-soil-300">Build {__BUILD_TIME__}</p>
    </div>
  )
}

function ProfileSection({
  profile,
  inputClass,
  onSave,
  onSignOut,
}: {
  profile: ReturnType<typeof useAppData>['profile']
  inputClass: string
  onSave: (displayName: string, avatarUrl: string) => Promise<void>
  onSignOut: () => Promise<void>
}) {
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '')
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl ?? '')

  return (
    <div className="mt-3 grid gap-3 text-sm">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs uppercase tracking-wide text-soil-400">Email</span>
        <input
          type="text"
          value={profile?.email ?? ''}
          disabled
          className="rounded-lg border border-soil-100 bg-soil-50 px-3 py-2 text-sm text-soil-400"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs uppercase tracking-wide text-soil-400">Display name</span>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs uppercase tracking-wide text-soil-400">Avatar URL</span>
        <input
          type="url"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          placeholder="https://example.com/avatar.png"
          className={inputClass}
        />
      </label>
      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="rounded-lg border border-soil-200 px-4 py-2 text-sm text-soil-600 transition-colors hover:bg-soil-50"
        >
          Sign out
        </button>
        <button
          type="button"
          onClick={() => void onSave(displayName, avatarUrl)}
          className="rounded-lg bg-terra-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-terra-600"
        >
          Save profile
        </button>
      </div>
    </div>
  )
}
