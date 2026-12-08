// lib/ai/infinall.ts
import type { AIAdapter, ChatMessage } from './adapter'
export class InfinallAdapter implements AIAdapter {
  private baseUrl = process.env.INFINALL_BASE_URL!.replace(/\/$/, '')
  private apiKey = process.env.INFINALL_API_KEY!
  async *streamChat(messages: ChatMessage[], model?: string): AsyncIterable<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
      body: JSON.stringify({ model: model ?? 'default', messages, stream: true }),
    })
    if (!res.ok || !res.body) throw new Error(`Upstream ${res.status}`)
    const reader = res.body.getReader()
    const dec = new TextDecoder()
    let buf = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += dec.decode(value, { stream: true })
      const lines = buf.split('\n'); buf = lines.pop() ?? ''
      for (const line of lines) {
        const t = line.trim()
        if (!t.startsWith('data:')) continue
        const data = t.slice(5).trim()
        if (data === '[DONE]') return
        try {
          const j = JSON.parse(data)
          const d = j.choices?.[0]?.delta?.content
          if (d) yield d
        } catch {}
      }
    }
  }
}
