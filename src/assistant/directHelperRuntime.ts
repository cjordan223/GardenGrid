export type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

export type DirectHelperResponse = {
  choices?: Array<{
    finish_reason?: string | null
    text?: unknown
    message?: {
      content?: unknown
      reasoning?: unknown
      reasoning_content?: unknown
      thinking?: unknown
    }
  }>
  output_text?: unknown
  output?: unknown
  model?: unknown
  usage?: unknown
  error?: { message?: string } | string
}

export function normalizeBaseUrl(value: string) {
  return value.trim().replace(/\/+$/, '')
}

export function helperNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function defaultMaxTokensForModel(model: string) {
  return isQwenThinkingModel(model) ? 1800 : 700
}

export function shouldDisableThinking(model: string) {
  return isQwenThinkingModel(model)
}

export function extractAssistantReply(payload: DirectHelperResponse | null | undefined) {
  const firstChoice = payload?.choices?.[0]
  const reply = firstNonEmpty([
    normalizeAssistantContent(firstChoice?.message?.content),
    normalizeAssistantContent(firstChoice?.text),
    normalizeAssistantContent(payload?.output_text),
    normalizeResponsesOutput(payload?.output),
  ])

  return reply
}

export function describeMissingAssistantReply(payload: DirectHelperResponse | null | undefined) {
  const firstChoice = payload?.choices?.[0]
  const finishReason = typeof firstChoice?.finish_reason === 'string' ? firstChoice.finish_reason : null
  const reasoning = firstNonEmpty([
    normalizeAssistantContent(firstChoice?.message?.reasoning),
    normalizeAssistantContent(firstChoice?.message?.reasoning_content),
    normalizeAssistantContent(firstChoice?.message?.thinking),
  ])

  if (reasoning && finishReason === 'length') {
    return 'The helper model spent its token budget on reasoning before producing a final answer. Increase VITE_GARDEN_HELPER_MAX_TOKENS or use a non-thinking model.'
  }

  if (reasoning) {
    return 'The helper model returned reasoning but no final answer text.'
  }

  return 'The helper runtime returned no assistant text.'
}

export function formatUpstreamError(error: DirectHelperResponse['error']) {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && typeof error.message === 'string') return error.message
  return null
}

function isQwenThinkingModel(model: string) {
  return model.trim().toLowerCase().startsWith('qwen3')
}

function normalizeAssistantContent(content: unknown): string {
  if (typeof content === 'string') return stripThinkingBlocks(content).trim()
  if (!Array.isArray(content)) return ''

  return content.map(normalizeContentPart).join('').trim()
}

function normalizeContentPart(part: unknown): string {
  if (typeof part === 'string') return stripThinkingBlocks(part)
  if (!isRecord(part)) return ''

  const text = normalizeAssistantContent(part.text)
  if (text) return text

  const nestedContent = normalizeAssistantContent(part.content)
  if (nestedContent) return nestedContent

  return normalizeAssistantContent(part.output_text)
}

function normalizeResponsesOutput(output: unknown) {
  if (!Array.isArray(output)) return ''
  return output.map(normalizeContentPart).join('').trim()
}

function stripThinkingBlocks(value: string) {
  return value.replace(/<think>[\s\S]*?<\/think>/gi, '')
}

function firstNonEmpty(values: string[]) {
  return values.find((value) => value.length > 0) ?? ''
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}
