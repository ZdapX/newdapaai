// lib/ai/adapter.ts
export interface ChatMessage { role: 'user' | 'assistant' | 'system'; content: string }
export interface AIAdapter {
  streamChat(messages: ChatMessage[], model?: string): AsyncIterable<string>
}
export function getAIAdapter(): AIAdapter {
  if (!process.env.INFINALL_BASE_URL || !process.env.INFINALL_API_KEY) {
    throw new Error('INFINALL_BASE_URL / INFINALL_API_KEY not configured')
  }
  const { InfinallAdapter } = require('./infinall')
  return new InfinallAdapter()
}
