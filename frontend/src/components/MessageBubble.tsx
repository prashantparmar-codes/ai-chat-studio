import { Check, Copy, RefreshCw, UserRound } from 'lucide-react'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { Message } from '../types/chat'

interface Props { message: Message; onRegenerate?: () => void }
const copy = async (text: string) => navigator.clipboard.writeText(text)

export function MessageBubble({ message, onRegenerate }: Props) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => { await copy(message.content); setCopied(true); setTimeout(() => setCopied(false), 1800) }
  const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(message.createdAt))
  return <article className={`group flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
    {message.role === 'assistant' && <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-cyan-400/20 bg-cyan-400/10 text-cyan-200">✦</div>}
    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'rounded-tr-sm bg-cyan-300 text-slate-950' : 'rounded-tl-sm border border-white/8 bg-slate-900/70 text-slate-200'}`}>
      {message.role === 'assistant' ? <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ code({ className, children }) { const match = /language-(\w+)/.exec(className ?? ''); const code = String(children).replace(/\n$/, ''); return match ? <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div" className="!my-3 !rounded-lg !bg-slate-950 !p-3 !text-xs">{code}</SyntaxHighlighter> : <code className="rounded bg-slate-800 px-1 py-0.5 text-cyan-200">{children}</code> } }}>{message.content}</ReactMarkdown> : <p className="whitespace-pre-wrap">{message.content}</p>}
      <div className={`mt-2 flex items-center gap-2 text-[11px] ${message.role === 'user' ? 'text-slate-700' : 'text-slate-500'}`}><span>{time}</span>{message.role === 'assistant' && <><button onClick={handleCopy} className="ml-auto inline-flex items-center gap-1 hover:text-slate-200" aria-label="Copy response">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? 'Copied' : 'Copy'}</button>{onRegenerate && <button onClick={onRegenerate} className="inline-flex items-center gap-1 hover:text-slate-200" aria-label="Regenerate response"><RefreshCw size={13} />Retry</button>}</>}</div>
    </div>
    {message.role === 'user' && <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-800 text-slate-300"><UserRound size={15} /></div>}
  </article>
}
