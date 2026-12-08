import { timingSafeEqual } from 'crypto'

export function verifyBearer(authHeader: string | null): boolean {
  if (!authHeader?.startsWith('Bearer ')) return false
  const provided = authHeader.slice(7).trim()
  const expected = process.env.MCP_ACCESS_TOKEN_SECRET ?? ''
  if (!expected || !provided) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
