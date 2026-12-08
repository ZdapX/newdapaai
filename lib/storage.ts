export type Msg = { id: string; role: 'user' | 'assistant' | 'system'; content: string; ts: number }
export type Conv = { id: string; title: string; messages: Msg[]; updatedAt: number }

const KEY = 'dapa.conversations.v1'

export function loadConversations(): Conv[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] }
}

export function saveConversations(list: Conv[]) {
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function upsertConversation(conv: Conv) {
  const list = loadConversations()
  const i = list.findIndex(c => c.id === conv.id)
  if (i === -1) list.unshift(conv); else list[i] = conv
  list.sort((a, b) => b.updatedAt - a.updatedAt)
  saveConversations(list)
}

export function deleteConversation(id: string) {
  saveConversations(loadConversations().filter(c => c.id !== id))
}
