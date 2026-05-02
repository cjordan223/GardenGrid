import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import Database from 'better-sqlite3'

const ROOT_DIR = dirname(dirname(fileURLToPath(import.meta.url)))
const DATA_DIR = join(ROOT_DIR, 'data')
const DB_PATH = join(DATA_DIR, 'garden.db')

if (typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(join(ROOT_DIR, '.env'))
}

let db = null
let dbInitError = null

try {
  mkdirSync(DATA_DIR, { recursive: true })
  db = new Database(DB_PATH)
  db.pragma('journal_mode = WAL')
  db.exec('CREATE TABLE IF NOT EXISTS snapshots (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT)')
} catch (error) {
  dbInitError = error instanceof Error ? error : new Error(String(error))
  console.warn(`SQLite sync disabled: ${dbInitError.message}`)
}

const app = express()
app.use(cors())
app.use(express.json({ limit: '50mb' }))

const HELPER_BASE_URL = normalizeBaseUrl(process.env.GARDEN_HELPER_BASE_URL ?? 'http://192.168.1.19:11434/v1')
const HELPER_MODEL = process.env.GARDEN_HELPER_MODEL ?? 'qwen3:30b'
const HELPER_API_KEY = process.env.GARDEN_HELPER_API_KEY ?? ''
const HELPER_TIMEOUT_MS = Number(process.env.GARDEN_HELPER_TIMEOUT_MS ?? 45000)

app.get('/api/sync', (req, res) => {
  if (!db) {
    res.status(503).json({ error: 'SQLite sync is unavailable in the current runtime.' })
    return
  }
  const row = db.prepare('SELECT data FROM snapshots WHERE id = 1').get()
  if (row) {
    res.json(JSON.parse(row.data))
  } else {
    res.json(null)
  }
})

app.post('/api/sync', (req, res) => {
  if (!db) {
    res.status(503).json({ error: 'SQLite sync is unavailable in the current runtime.' })
    return
  }
  const stmt = db.prepare(
    'INSERT INTO snapshots (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data'
  )
  stmt.run(JSON.stringify(req.body))
  res.json({ success: true })
})

app.get('/api/helper-chat/status', (_req, res) => {
  res.json({
    provider: 'openai-compatible',
    baseUrl: HELPER_BASE_URL,
    model: HELPER_MODEL,
    apiKeyConfigured: HELPER_API_KEY.length > 0,
  })
})

app.post('/api/helper-chat', async (req, res) => {
  const { messages, model, temperature, maxTokens } = req.body ?? {}

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'Expected a non-empty messages array.' })
    return
  }

  const invalidMessage = messages.find(
    (message) =>
      !message ||
      typeof message !== 'object' ||
      !['system', 'user', 'assistant'].includes(message.role) ||
      typeof message.content !== 'string'
  )

  if (invalidMessage) {
    res.status(400).json({ error: 'Each message must include a valid role and string content.' })
    return
  }

  const selectedModel = typeof model === 'string' && model.trim().length > 0 ? model.trim() : HELPER_MODEL
  const think = shouldDisableThinking(selectedModel) ? false : undefined

  const headers = {
    'Content-Type': 'application/json',
    ...(HELPER_API_KEY ? { Authorization: `Bearer ${HELPER_API_KEY}` } : {}),
  }

  try {
    const upstream = await fetch(`${HELPER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: selectedModel,
        messages,
        temperature: typeof temperature === 'number' ? temperature : 0.2,
        max_tokens: typeof maxTokens === 'number' ? maxTokens : 700,
        ...(think === undefined ? {} : { think }),
      }),
      signal: AbortSignal.timeout(HELPER_TIMEOUT_MS),
    })

    const payload = await upstream.json().catch(() => null)
    if (!upstream.ok) {
      const upstreamMessage =
        payload && typeof payload === 'object' && payload && 'error' in payload
          ? formatUpstreamError(payload.error)
          : null

      res.status(upstream.status).json({
        error: upstreamMessage ?? `Upstream helper request failed with status ${upstream.status}.`,
      })
      return
    }

    const content = payload?.choices?.[0]?.message?.content
    const reply = normalizeAssistantContent(content)
    if (!reply) {
      res.status(502).json({ error: 'The helper endpoint returned no assistant text.' })
      return
    }

    res.json({
      reply,
      model: payload?.model ?? selectedModel,
      usage: payload?.usage ?? null,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      res.status(504).json({ error: `The helper model did not respond within ${HELPER_TIMEOUT_MS}ms.` })
      return
    }

    res.status(502).json({
      error: error instanceof Error ? error.message : 'Unable to reach the helper endpoint.',
    })
  }
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Backend SQLite sync server running on http://localhost:${PORT}`)
})

function normalizeBaseUrl(value) {
  return value.trim().replace(/\/+$/, '')
}

function normalizeAssistantContent(content) {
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

function formatUpstreamError(error) {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && typeof error.message === 'string') return error.message
  return null
}

function shouldDisableThinking(model) {
  return model.startsWith('qwen3')
}
