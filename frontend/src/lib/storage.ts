import type { Conversation } from '../types/chat'

const storageKey = 'ai-chat-studio-conversations'
export const loadConversations = (): Conversation[] => {
  try { return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as Conversation[] } catch { return [] }
}
export const saveConversations = (conversations: Conversation[]) => localStorage.setItem(storageKey, JSON.stringify(conversations))
