import { describe, expect, it } from 'vitest'
import {
  defaultMaxTokensForModel,
  describeMissingAssistantReply,
  extractAssistantReply,
  helperNumber,
} from './directHelperRuntime'

describe('extractAssistantReply', () => {
  it('reads normal chat completion message content', () => {
    expect(
      extractAssistantReply({
        choices: [{ message: { content: '  Plant the open north squares with chard.  ' } }],
      })
    ).toBe('Plant the open north squares with chard.')
  })

  it('joins text content parts from compatible runtimes', () => {
    expect(
      extractAssistantReply({
        choices: [
          {
            message: {
              content: [{ text: 'Use kale' }, ' and ', { text: 'beets.' }],
            },
          },
        ],
      })
    ).toBe('Use kale and beets.')
  })

  it('reads text fields from completion and responses-style payloads', () => {
    expect(extractAssistantReply({ choices: [{ text: 'Fallback text.' }] })).toBe('Fallback text.')
    expect(extractAssistantReply({ output_text: 'Responses output.' })).toBe('Responses output.')
    expect(
      extractAssistantReply({
        output: [{ content: [{ type: 'output_text', text: 'Nested responses output.' }] }],
      })
    ).toBe('Nested responses output.')
  })

  it('does not treat Qwen reasoning as final assistant text', () => {
    expect(
      extractAssistantReply({
        choices: [
          {
            finish_reason: 'length',
            message: {
              content: '',
              reasoning: 'The model spent its budget thinking.',
            },
          },
        ],
      })
    ).toBe('')
  })
})

describe('describeMissingAssistantReply', () => {
  it('explains Qwen-style reasoning budget exhaustion', () => {
    expect(
      describeMissingAssistantReply({
        choices: [
          {
            finish_reason: 'length',
            message: {
              content: '',
              reasoning: 'Thinking only.',
            },
          },
        ],
      })
    ).toContain('spent its token budget on reasoning')
  })
})

describe('helper runtime defaults', () => {
  it('uses a larger default token budget for Qwen3 thinking models', () => {
    expect(defaultMaxTokensForModel('qwen3:30b')).toBeGreaterThan(700)
    expect(defaultMaxTokensForModel('qwen2.5:7b')).toBe(700)
  })

  it('ignores invalid numeric env values', () => {
    expect(helperNumber('1200', 700)).toBe(1200)
    expect(helperNumber('0', 700)).toBe(700)
    expect(helperNumber(undefined, 700)).toBe(700)
  })
})
