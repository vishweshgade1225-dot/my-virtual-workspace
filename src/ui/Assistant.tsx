import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowUp, X } from 'lucide-react'
import { portfolio } from '@/data/portfolio'
import { useStore } from '@/store/useStore'
import { goTo } from '@/utils/actions'
import { answer, SUGGESTIONS, type Answer } from '@/utils/faq'

export const BotFace = ({ size = 34 }: { size?: number }) => (
  <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
    <path d="M20 6V2.5" stroke="#cdd6f5" strokeWidth="2" /><circle cx="20" cy="2.8" r="2.3" fill="#ffb566" />
    <rect x="3" y="6" width="34" height="29" rx="12" fill="#e8ecfa" /><rect x="7.5" y="11" width="25" height="18" rx="8" fill="#141a33" />
    <ellipse cx="15" cy="19.5" rx="2.3" ry="3.4" fill="#7fd0ff" /><ellipse cx="25" cy="19.5" rx="2.3" ry="3.4" fill="#7fd0ff" />
  </svg>
)

type Msg = { me?: boolean } & Answer
const hello: Msg = { text: `Hi, I look after ${portfolio.name.split(' ')[0]}’s room. Ask me anything about the work here. I only answer from this portfolio.` }

export function Assistant() {
  const set = useStore((s) => s.set)
  const [log, setLog] = useState<Msg[]>([hello])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [log, busy])
  const ask = async (text: string) => {
    if (!text.trim() || busy) return
    setQ('')
    setLog((l) => [...l, { me: true, text }])
    setBusy(true)
    const a = await answer(text)
    setBusy(false)
    setLog((l) => [...l, a])
  }
  return (
    <motion.section role="dialog" aria-label="Robot assistant" initial={{ opacity: 0, y: 26, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.98 }} transition={{ type: 'spring', stiffness: 360, damping: 32 }} className="glass fixed right-3 bottom-[calc(7rem+var(--lift))] left-3 z-40 flex h-[min(480px,60vh)] flex-col overflow-hidden rounded-[22px] sm:right-7 sm:bottom-[calc(6rem+var(--lift))] sm:left-auto sm:w-[370px]">
      <div className="flex items-center gap-3 border-b border-line p-3.5 pl-4">
        <BotFace /><h2 className="flex-1 text-[17px] font-bold">Ask the robot</h2>
        <button onClick={() => set({ assistant: false })} aria-label="Close" className="grid size-9 place-items-center rounded-lg text-soft hover:bg-white/10"><X size={18} /></button>
      </div>
      <div className="flex-1 scroll-soft p-4" aria-live="polite">
        {log.map((m, i) => (
          <div key={i} className={`mb-3 ${m.me ? 'ml-10 text-right' : 'mr-6'}`}>
            <p className={`inline-block rounded-2xl px-3.5 py-2.5 text-left text-[15px] leading-relaxed ${m.me ? 'bg-electric/30' : 'bg-white/[0.07]'}`}>{m.text}</p>
            {m.go && <div className="mt-2 flex flex-wrap gap-1.5">{m.go.map((g) => <button key={g.label} onClick={() => goTo(g.focus, g.item)} className="rounded-lg border border-amber/50 px-2.5 py-1.5 text-[14px] font-semibold text-amber hover:bg-amber/15">{g.label}</button>)}</div>}
          </div>
        ))}
        {log.length === 1 && <div className="flex flex-wrap gap-1.5">{SUGGESTIONS.map((s) => <button key={s} onClick={() => void ask(s)} className="rounded-lg border border-line px-2.5 py-1.5 text-[14px] text-soft hover:border-electric/60 hover:text-paper">{s}</button>)}</div>}
        {busy && <p className="text-[14.5px] text-faint">Thinking…</p>}
        <div ref={end} />
      </div>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); void ask(q) }} className="flex gap-2 border-t border-line p-3">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} maxLength={300} placeholder="Ask about projects, skills…" aria-label="Your question" className="field !py-2" />
        <button disabled={!q.trim() || busy} aria-label="Send" className="btn btn-main !min-h-11 !px-3"><ArrowUp size={19} /></button>
      </form>
    </motion.section>
  )
}
