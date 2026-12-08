'use client'
import { useEffect, useState } from 'react'
import { Copy, Activity } from 'lucide-react'

export default function McpDashboard() {
  const [status, setStatus] = useState<any>(null)
  const [tools, setTools] = useState<any[]>([])
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/mcp/status').then(r => r.json()).then(setStatus)
    fetch('/api/mcp/tools').then(r => r.json()).then(j => setTools(j.tools ?? []))
  }, [])

  function copy(text: string, label: string) {
    navigator.clipboard.writeText(text)
    setCopied(label); setTimeout(() => setCopied(null), 1500)
  }

  const endpoint = typeof window !== 'undefined' ? `${location.origin}/mcp` : '/mcp'

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-2xl font-semibold mb-6">MCP Connector</h1>
      <div className="grid gap-4 max-w-2xl">
        <div className="bg-zinc-900 rounded-lg p-4">
          <div className="text-zinc-400 text-sm">Server Status</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{status?.online ? 'Online' : 'Offline'}</span>
            <span className="text-zinc-500 text-sm ml-auto">{status?.toolCount ?? 0} tools</span>
          </div>
        </div>

        <div className="bg-zinc-900 rounded-lg p-4">
          <div className="text-zinc-400 text-sm mb-2">Endpoint URL</div>
          <div className="flex gap-2">
            <code className="flex-1 bg-black rounded px-3 py-2 text-sm text-cyan-300 overflow-x-auto">{endpoint}</code>
            <button onClick={() => copy(endpoint, 'url')} className="px-3 rounded bg-zinc-800 hover:bg-zinc-700"><Copy size={16} /></button>
          </div>
          {copied === 'url' && <div className="text-xs text-emerald-400 mt-1">Copied</div>}
        </div>

        <div className="bg-zinc-900 rounded-lg p-4">
          <div className="text-zinc-400 text-sm mb-2">Access Token</div>
          <div className="text-zinc-500 text-sm">
            Token adalah nilai <code className="text-purple-300">MCP_ACCESS_TOKEN_SECRET</code> di environment Vercel.
            Rotasi = ganti env lalu redeploy. Token tidak pernah dikirim ke browser.
          </div>
        </div>

        <div className="bg-zinc-900 rounded-lg p-4">
          <div className="text-zinc-400 text-sm mb-2">Tools ({tools.length})</div>
          <ul className="space-y-1 text-sm">
            {tools.map(t => (
              <li key={t.name} className="flex justify-between">
                <span className="text-purple-300">{t.name}</span>
                <span className="text-zinc-500 text-xs">{t.description}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
