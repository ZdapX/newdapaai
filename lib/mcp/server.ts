import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import * as T from './tools'

export function buildMcpServer() {
  const server = new McpServer({ name: 'dapa-ai', version: '1.1.0' })

  server.tool('get_app_info', 'Return DAPA AI metadata', {}, async () => ({
    content: [{ type: 'text', text: JSON.stringify(T.getAppInfo(), null, 2) }],
  }))

  server.tool('calculate', 'Evaluate a math expression. Allowed: digits, + - * /, parentheses.',
    { expression: z.string().min(1) },
    async ({ expression }) => {
      try {
        return { content: [{ type: 'text', text: JSON.stringify(T.calculate(expression)) }] }
      } catch (e: any) {
        return { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true }
      }
    })

  server.tool('convert_units', 'Convert units. Categories: length (m,km,cm,mm,mi,ft,in,yd), mass (kg,g,mg,lb,oz,ton), data (b,kb,mb,gb,tb), temperature (c,f,k).',
    { value: z.number(), from: z.string(), to: z.string() },
    async ({ value, from, to }) => {
      try {
        return { content: [{ type: 'text', text: JSON.stringify(T.convertUnits(value, from, to)) }] }
      } catch (e: any) {
        return { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true }
      }
    })

  server.tool('get_current_time', 'Current time. Optional IANA timezone (e.g. Asia/Jakarta).',
    { timezone: z.string().optional() },
    async ({ timezone }) => {
      try {
        return { content: [{ type: 'text', text: JSON.stringify(T.getCurrentTime(timezone)) }] }
      } catch (e: any) {
        return { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true }
      }
    })

  server.tool('search_text', 'Find occurrences of a query inside a provided text.',
    { text: z.string(), query: z.string().min(1), case_sensitive: z.boolean().optional() },
    async ({ text, query, case_sensitive }) => {
      try {
        return { content: [{ type: 'text', text: JSON.stringify(T.searchText(text, query, case_sensitive)) }] }
      } catch (e: any) {
        return { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true }
      }
    })

  return server
}
