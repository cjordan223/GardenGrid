import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppData } from '../data/app-data-context'
import { buildGardenHelperSystemPrompt } from './gardenHelperContext'
import { readGopherProtectionConfirmed } from '../plan/planningPreferences'

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

type DirectHelperResponse = {
  choices?: Array<{
    message?: {
      content?: string | Array<{ text?: string } | string>
    }
  }>
  model?: string
  usage?: unknown
  error?: { message?: string } | string
}

const STARTER_PROMPTS = [
  'What should I plant next to improve this plan?',
  'What are the biggest weaknesses in my current layout?',
  'How should I think about this garden for sustenance first?',
]

const DIRECT_HELPER_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_GARDEN_HELPER_BASE_URL ?? 'http://192.168.1.19:11434/v1')
const DIRECT_HELPER_MODEL = import.meta.env.VITE_GARDEN_HELPER_MODEL ?? 'qwen3:30b'
const DIRECT_HELPER_API_KEY = import.meta.env.VITE_GARDEN_HELPER_API_KEY ?? 'ollama'
const DIRECT_HELPER_TIMEOUT_MS = Number(import.meta.env.VITE_GARDEN_HELPER_TIMEOUT_MS ?? 45000)

type GardenHelperPanelProps = {
  className?: string
}

export function GardenHelperPanel({ className = 'mt-6' }: GardenHelperPanelProps) {
  const { beds, catalog, logsByPlanting, plantings } = useAppData()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [model, setModel] = useState<string | null>(null)
  const [gopherProtectionConfirmed] = useState(readGopherProtectionConfirmed)

  const systemPrompt = useMemo(
    () =>
      buildGardenHelperSystemPrompt({
        beds,
        plantings,
        catalog,
        logsByPlanting,
        gopherProtectionConfirmed,
      }),
    [beds, catalog, gopherProtectionConfirmed, logsByPlanting, plantings]
  )

  async function submitQuestion(question: string) {
    const trimmed = question.trim()
    if (!trimmed || pending) return

    const nextHistory = [...messages, { role: 'user', content: trimmed } satisfies ChatMessage]
    setMessages(nextHistory)
    setInput('')
    setPending(true)
    setError(null)

    try {
      const response = await fetch(`${DIRECT_HELPER_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(DIRECT_HELPER_API_KEY ? { Authorization: `Bearer ${DIRECT_HELPER_API_KEY}` } : {}),
        },
        body: JSON.stringify({
          model: DIRECT_HELPER_MODEL,
          messages: [{ role: 'system', content: systemPrompt }, ...nextHistory],
          temperature: 0.2,
          max_tokens: 700,
          ...(shouldDisableThinking(DIRECT_HELPER_MODEL) ? { think: false } : {}),
        }),
        signal: AbortSignal.timeout(DIRECT_HELPER_TIMEOUT_MS),
      })

      const payload = (await response.json().catch(() => null)) as DirectHelperResponse | null

      if (!response.ok) {
        throw new Error(
          formatUpstreamError(payload?.error) ?? `The helper runtime returned status ${response.status}.`
        )
      }

      const reply = normalizeAssistantContent(payload?.choices?.[0]?.message?.content)
      if (!reply) {
        throw new Error('The helper runtime returned no assistant text.')
      }

      setMessages((current) => [...current, { role: 'assistant', content: reply }])
      setModel(typeof payload?.model === 'string' ? payload.model : DIRECT_HELPER_MODEL)
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Garden Helper could not reach the configured runtime.'
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <section className={className}>
      <h3 className="text-xs uppercase tracking-wide text-stone-400">Garden helper</h3>
      <div className="mt-2 rounded-xl border border-soil-200 bg-white">
        <div className="border-b border-soil-100 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-medium text-soil-800">Plan-aware chat</div>
              <p className="mt-1 text-xs leading-5 text-soil-500">
                Uses your current garden layout plus the Halcyon reference guide. Best results come from the
                recommended Mac mini runtime in{' '}
                <Link to="/app/settings" className="text-leaf-700 underline underline-offset-2">
                  Settings
                </Link>.
              </p>
            </div>
            {model && <div className="rounded-full bg-soil-50 px-2.5 py-1 text-[11px] text-soil-500">{model}</div>}
          </div>
        </div>

        <div className="space-y-3 px-4 py-4">
          {messages.length === 0 ? (
            <div className="rounded-lg border border-dashed border-soil-200 bg-soil-50/60 p-3 text-xs leading-5 text-soil-500">
              Ask for planting recommendations, layout critique, succession ideas, or climate-fit guidance.
            </div>
          ) : (
            <div className="max-h-96 space-y-3 overflow-auto pr-1">
              {messages.map((message, index) => (
                <article
                  key={`${message.role}:${index}`}
                  className={`rounded-xl px-3 py-2.5 text-sm leading-6 ${
                    message.role === 'user'
                      ? 'bg-leaf-50 text-soil-700'
                      : 'border border-soil-200 bg-soil-50/40 text-soil-700'
                  }`}
                >
                  <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-soil-400">
                    {message.role === 'user' ? 'You' : 'Garden Helper'}
                  </div>
                  <div className="whitespace-pre-wrap">{message.content}</div>
                </article>
              ))}
              {pending && (
                <div className="rounded-xl border border-soil-200 bg-white px-3 py-2.5 text-sm text-soil-500">
                  Thinking through the current layout…
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={pending}
                onClick={() => void submitQuestion(prompt)}
                className="rounded-full border border-soil-200 px-3 py-1.5 text-xs text-soil-600 transition-colors hover:bg-soil-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="space-y-2"
            onSubmit={(event) => {
              event.preventDefault()
              void submitQuestion(input)
            }}
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              rows={4}
              placeholder="Ask about crop choices, succession, spacing, weak spots, or next steps."
              className="w-full rounded-xl border border-soil-200 bg-white px-3 py-2.5 text-sm text-soil-800 outline-none transition-colors focus:border-leaf-400"
            />
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setMessages([])
                  setError(null)
                }}
                className="rounded-lg border border-soil-200 px-3 py-2 text-sm text-soil-600 transition-colors hover:bg-soil-50"
              >
                Clear chat
              </button>
              <button
                type="submit"
                disabled={pending || input.trim().length === 0}
                className="rounded-lg bg-leaf-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-leaf-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Ask helper
              </button>
            </div>
          </form>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700">
              {error}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function normalizeBaseUrl(value: string) {
  return value.trim().replace(/\/+$/, '')
}

function normalizeAssistantContent(content: string | Array<{ text?: string } | string> | undefined) {
  if (typeof content === 'string') return content.trim()
  if (!Array.isArray(content)) return ''

  return content
    .map((part) => {
      if (typeof part === 'string') return part
      if (part && typeof part === 'object' && typeof part.text === 'string') return part.text
      return ''
    })
    .join('')
    .trim()
}

function formatUpstreamError(error: DirectHelperResponse['error']) {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && typeof error.message === 'string') return error.message
  return null
}

function shouldDisableThinking(model: string) {
  return model.startsWith('qwen3')
}
