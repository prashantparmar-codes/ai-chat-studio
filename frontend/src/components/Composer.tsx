import { ArrowUp } from 'lucide-react'
import { useEffect, useRef } from 'react'

interface Props { value: string; onChange: (value: string) => void; onSend: () => void; disabled: boolean }
export function Composer({ value, onChange, onSend, disabled }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { const textarea = ref.current; if (!textarea) return; textarea.style.height = 'auto'; textarea.style.height = `${Math.min(textarea.scrollHeight, 176)}px` }, [value])
  return <div className="border-t border-white/8 bg-slate-950/80 px-3 py-3 backdrop-blur sm:px-6"><div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-white/10 bg-slate-900 px-3 py-2 shadow-xl shadow-black/10 focus-within:border-cyan-300/40"><textarea ref={ref} value={value} onChange={event => onChange(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); onSend() } }} placeholder="Message AI Chat Studio…" rows={1} className="max-h-44 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-sm text-slate-100 outline-none placeholder:text-slate-500" /><button onClick={onSend} disabled={disabled || !value.trim()} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyan-300 text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-30" aria-label="Send message"><ArrowUp size={18} /></button></div><p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-slate-600">Enter to send · Shift + Enter for a new line</p></div>
}
