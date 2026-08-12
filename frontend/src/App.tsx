import { Menu, MessageSquarePlus, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { AmbientScene } from './components/AmbientScene'
import { Composer } from './components/Composer'
import { MessageBubble } from './components/MessageBubble'
import { Sidebar } from './components/Sidebar'
import { getModels, requestChat } from './lib/api'
import { loadConversations, saveConversations } from './lib/storage'
import type { Conversation, Message } from './types/chat'

const prompts = [
  'Explain this Python code',
  'Help me debug this error',
  'Explain React hooks',
  'Create a REST API example',
]

const fallbackModels = ['gpt-4.1-mini']

export default function App() {
  const [conversations, setConversations] =
    useState<Conversation[]>(loadConversations)

  const [activeId, setActiveId] = useState<string | null>(
    () => loadConversations()[0]?.id ?? null,
  )

  const [input, setInput] = useState('')
  const [models, setModels] = useState(fallbackModels)
  const [model, setModel] = useState(fallbackModels[0])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)

  const active = useMemo(
    () =>
      conversations.find((conversation) => conversation.id === activeId) ??
      null,
    [conversations, activeId],
  )

  useEffect(() => {
    saveConversations(conversations)
  }, [conversations])

  useEffect(() => {
    getModels()
      .then((items) => {
        if (items.length > 0) {
          setModels(items)

          setModel((current) =>
            items.includes(current) ? current : items[0],
          )
        }
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [active?.messages.length, busy])

  const newChat = () => {
    setActiveId(null)
    setInput('')
    setError(null)
    setSidebarOpen(false)
  }

  const updateConversation = (conversation: Conversation) => {
    setConversations((current) =>
      [
        conversation,
        ...current.filter(
          (item) => item.id !== conversation.id,
        ),
      ].sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt),
      ),
    )
  }

  const send = async (
    override?: string,
    history?: Message[],
  ) => {
    const content = (override ?? input).trim()

    if (!content || busy) {
      return
    }

    setError(null)
    setInput('')
    setBusy(true)

    const createdAt = new Date().toISOString()

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      createdAt,
    }

    const conversation: Conversation =
      active ??
      {
        id: crypto.randomUUID(),
        title: content.slice(0, 42),
        messages: [],
        updatedAt: createdAt,
      }

    const previousMessages =
      history ?? conversation.messages

    const pending: Conversation = {
      ...conversation,
      messages: [
        ...previousMessages,
        userMessage,
      ],
      updatedAt: createdAt,
    }

    setActiveId(conversation.id)
    updateConversation(pending)

    try {
      const reply = await requestChat(
        pending.messages,
        model,
      )

      updateConversation({
        ...pending,
        messages: [
          ...pending.messages,
          reply,
        ],
        updatedAt: reply.createdAt,
      })
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const regenerate = () => {
    if (!active) {
      return
    }

    const index = active.messages
      .map((message) => message.role)
      .lastIndexOf('user')

    if (index >= 0) {
      send(
        active.messages[index].content,
        active.messages.slice(0, index),
      )
    }
  }

  const remove = (id: string) => {
    setConversations((current) =>
      current.filter((conversation) => conversation.id !== id),
    )

    if (activeId === id) {
      newChat()
    }
  }

  return (
    <main className="h-dvh overflow-hidden bg-slate-950 text-slate-100">
      {/* Mobile sidebar overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity lg:hidden ${
          sidebarOpen
            ? 'opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen
            ? 'translate-x-0'
            : '-translate-x-full'
        }`}
      >
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onNew={newChat}
          onSelect={(id) => {
            setActiveId(id)
            setSidebarOpen(false)
          }}
          onDelete={remove}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main chat area */}
      <section className="flex h-full min-w-0 flex-col">
        {/* Header */}
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-white/10 px-3 sm:gap-3 sm:px-6">
          {/* Mobile menu */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-900 hover:text-slate-200 lg:hidden"
            aria-label="Open chat history"
          >
            <Menu size={20} />
          </button>

          {/* Desktop title only */}
          <div className="hidden min-w-0 lg:block">
            <h1 className="truncate text-sm font-semibold">
              {active?.title ?? 'New conversation'}
            </h1>
          </div>

          {/* Model selector */}
          <div className="ml-auto flex min-w-0 items-center gap-2">
            <select
              value={model}
              onChange={(event) =>
                setModel(event.target.value)
              }
              className="max-w-[150px] truncate rounded-lg border border-white/10 bg-slate-900 px-2 py-2 text-xs text-slate-300 outline-none focus:border-cyan-300/50 sm:max-w-[220px]"
              aria-label="Select model"
            >
              {models.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {/* New chat */}
            <button
              onClick={newChat}
              className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-900 hover:text-slate-200"
              aria-label="New conversation"
            >
              <MessageSquarePlus size={19} />
            </button>
          </div>
        </header>

        {/* Messages / Welcome screen */}
        <div className="relative min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-3 py-5 sm:px-6 sm:py-8">
            {!active ? (
              /* Welcome screen */
              <div className="relative min-h-[52vh] overflow-hidden rounded-3xl border border-white/10 bg-slate-900/40 p-5 sm:p-10">
                <AmbientScene />

                <div className="relative max-w-xl">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/5 px-3 py-1 text-xs text-cyan-200">
                    <Sparkles size={14} />
                    AI Chat Studio
                  </div>

                  <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    Think, build, and experiment.
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    Your AI workspace for thinking,
                    building, and experimenting.
                  </p>

                  <div className="mt-8 grid gap-2 sm:grid-cols-2">
                    {prompts.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => setInput(prompt)}
                        className="rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-left text-sm text-slate-300 transition hover:border-cyan-300/30 hover:bg-slate-900"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Chat messages */
              <div className="space-y-5">
                {active.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    onRegenerate={
                      message.id ===
                        active.messages.at(-1)?.id &&
                      message.role === 'assistant'
                        ? regenerate
                        : undefined
                    }
                  />
                ))}

                {/* Thinking indicator */}
                {busy && (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span className="flex gap-1">
                      <i className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300 [animation-delay:-0.2s]" />
                      <i className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300 [animation-delay:-0.1s]" />
                      <i className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300" />
                    </span>
                    Thinking…
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
                    {error}
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}
          </div>
        </div>

        {/* Message composer */}
        <Composer
          value={input}
          onChange={setInput}
          onSend={() => send()}
          disabled={busy}
        />
      </section>
    </main>
  )
}