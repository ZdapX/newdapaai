import { getAIAdapter } from '@/lib/ai/adapter'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: Request) {
  const { messages, model } = await req.json()
  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: 'messages[] required' }, { status: 400 })
  }

  let adapter
  try { adapter = getAIAdapter() }
  catch (e: any) { return Response.json({ error: e.message }, { status: 500 }) }

  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder()
      try {
        for await (const chunk of adapter.streamChat(messages, model)) {
          controller.enqueue(enc.encode(`data: ${JSON.stringify({ delta: chunk })}\n\n`))
        }
        controller.enqueue(enc.encode('data: [DONE]\n\n'))
      } catch (e: any) {
        controller.enqueue(enc.encode(`data: ${JSON.stringify({ error: String(e?.message ?? e) })}\n\n`))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
  })
}
