import type { Message } from '../types/chat'

const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
export async function requestChat(messages: Message[], model: string): Promise<Message> {
  const response = await fetch(`${baseUrl}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: messages.map(({ role, content }) => ({ role, content })), model }) })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.detail ?? 'Unable to reach the AI service.')
  return { id: crypto.randomUUID(), role: 'assistant', content: data.message.content, createdAt: new Date().toISOString() }
}
export async function getModels(): Promise<string[]> {
  const response = await fetch(`${baseUrl}/api/models`)
  if (!response.ok) throw new Error('Unable to load models.')
  return (await response.json()).models
}
