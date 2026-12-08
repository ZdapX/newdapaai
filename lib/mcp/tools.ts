const UNIT_TABLE: Record<string, Record<string, number>> = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254, yd: 0.9144 },
  mass: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.453592, oz: 0.0283495, ton: 1000 },
  data: { b: 1, kb: 1024, mb: 1048576, gb: 1073741824, tb: 1099511627776 },
}

export function getAppInfo() {
  return {
    name: 'DAPA AI',
    version: '1.1.0',
    architecture: 'stateless',
    storage: 'browser localStorage',
    transport: 'streamable-http (stateless)',
    tools: 5,
  }
}

export function calculate(expression: string): { expression: string; result: number } {
  const tokens = expression.match(/\d+(\.\d+)?|[+\-*/()]/g)
  if (!tokens || tokens.join('') !== expression.replace(/\s/g, '')) {
    throw new Error('Invalid expression. Allowed: digits, + - * /, parentheses.')
  }
  const prec: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 }
  const out: (number | string)[] = []
  const ops: string[] = []
  for (const t of tokens) {
    if (!isNaN(Number(t))) out.push(Number(t))
    else if (t === '(') ops.push(t)
    else if (t === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') out.push(ops.pop()!)
      if (ops.pop() !== '(') throw new Error('Mismatched parentheses')
    } else {
      while (ops.length && prec[ops[ops.length - 1]] >= prec[t]) out.push(ops.pop()!)
      ops.push(t)
    }
  }
  while (ops.length) {
    const op = ops.pop()!
    if (op === '(') throw new Error('Mismatched parentheses')
    out.push(op)
  }
  const stack: number[] = []
  for (const t of out) {
    if (typeof t === 'number') { stack.push(t); continue }
    if (stack.length < 2) throw new Error('Malformed expression')
    const b = stack.pop()!, a = stack.pop()!
    if (t === '+') stack.push(a + b)
    else if (t === '-') stack.push(a - b)
    else if (t === '*') stack.push(a * b)
    else {
      if (b === 0) throw new Error('Division by zero')
      stack.push(a / b)
    }
  }
  if (stack.length !== 1 || !isFinite(stack[0])) throw new Error('Invalid result')
  return { expression, result: stack[0] }
}

export function convertUnits(value: number, from: string, to: string) {
  const f = from.toLowerCase(), t = to.toLowerCase()
  if (f === 'c' && t === 'f') return { value, from, to, result: value * 9 / 5 + 32 }
  if (f === 'f' && t === 'c') return { value, from, to, result: (value - 32) * 5 / 9 }
  if (f === 'c' && t === 'k') return { value, from, to, result: value + 273.15 }
  if (f === 'k' && t === 'c') return { value, from, to, result: value - 273.15 }
  for (const cat of Object.keys(UNIT_TABLE)) {
    const table = UNIT_TABLE[cat]
    if (table[f] !== undefined && table[t] !== undefined) {
      return { value, from: f, to: t, result: value * table[f] / table[t] }
    }
  }
  throw new Error(`Unsupported conversion: ${from} -> ${to}`)
}

export function getCurrentTime(timezone = 'UTC') {
  const now = new Date()
  let formatted: string
  try {
    formatted = now.toLocaleString('en-US', { timeZone: timezone })
  } catch {
    throw new Error(`Invalid timezone: ${timezone}`)
  }
  return { iso: now.toISOString(), timezone, formatted, unix: Math.floor(now.getTime() / 1000) }
}

export function searchText(text: string, query: string, caseSensitive = false) {
  if (!query) throw new Error('query required')
  const hay = caseSensitive ? text : text.toLowerCase()
  const needle = caseSensitive ? query : query.toLowerCase()
  const hits: { index: number; context: string }[] = []
  let i = 0
  while (true) {
    const idx = hay.indexOf(needle, i)
    if (idx === -1) break
    const start = Math.max(0, idx - 40)
    const end = Math.min(text.length, idx + needle.length + 40)
    hits.push({ index: idx, context: text.slice(start, end) })
    i = idx + needle.length
    if (hits.length >= 50) break
  }
  return { query, count: hits.length, hits }
}
