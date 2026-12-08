import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { buildMcpServer } from '@/lib/mcp/server'
import { verifyBearer } from '@/lib/mcp/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function POST(req: Request) {
  if (!verifyBearer(req.headers.get('authorization'))) {
    return Response.json(
      { jsonrpc: '2.0', error: { code: -32001, message: 'Unauthorized' }, id: null },
      { status: 401 }
    )
  }

  const body = await req.json().catch(() => null)
  if (!body) {
    return Response.json(
      { jsonrpc: '2.0', error: { code: -32700, message: 'Parse error' }, id: null },
      { status: 400 }
    )
  }

  const server = buildMcpServer()
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  })

  let statusCode = 200
  let payload = ''
  const headerMap = new Headers({ 'Content-Type': 'application/json' })

  const shimRes = {
    statusCode: 200,
    headersSent: false,
    setHeader(k: string, v: string) { headerMap.set(k, v) },
    getHeader(k: string) { return headerMap.get(k) },
    writeHead(code: number, h?: Record<string, string>) {
      this.statusCode = code
      if (h) for (const [k, v] of Object.entries(h)) headerMap.set(k, v)
      return this
    },
    end(chunk?: string) {
      payload = chunk ?? payload
      this.headersSent = true
    },
    get status() { return this.statusCode },
  }

  const shimReq = Object.assign(req, { body })

  try {
    await server.connect(transport)
    await transport.handleRequest(shimReq as any, shimRes as any, body)
    statusCode = shimRes.statusCode
    payload = payload || '{}'
  } catch (e: any) {
    statusCode = 500
    payload = JSON.stringify({
      jsonrpc: '2.0',
      error: { code: -32603, message: e?.message ?? 'Internal error' },
      id: body?.id ?? null,
    })
  } finally {
    await transport.close().catch(() => {})
  }

  return new Response(payload, { status: statusCode, headers: headerMap })
}

export async function GET() {
  return new Response('MCP endpoint — use POST with JSON-RPC and Bearer token.', {
    status: 405, headers: { Allow: 'POST' },
  })
}

export async function DELETE() {
  return new Response(null, { status: 405, headers: { Allow: 'POST' } })
}
