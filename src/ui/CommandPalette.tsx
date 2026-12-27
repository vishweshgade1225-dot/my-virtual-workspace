import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { CornerDownLeft, Search } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { searchCommands } from './commands'

export function CommandPalette() {
  const set = useStore((s) => s.set)
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const list = useMemo(() => searchCommands(q), [q])
  const listRef = useRef<HTMLUListElement>(null)
  const prev = useRef(document.activeElement as HTMLElement | null)
  useEffect(() => { const p = prev.current; return () => p?.focus?.({ preventScroll: true }) }, [])
  useEffect(() => { listRef.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }) }, [i, list])
  const close = () => set({ palette: false })
  const run = (n: number) => { const c = list[n]; if (c) { close(); c.run() } }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} onPointerDown={(e) => e.target === e.currentTarget && close()} className="fixed inset-0 z-50 flex items-start justify-center bg-night/60 px-3 pt-[12vh]">
      <motion.div role="dialog" aria-modal="true" aria-label="Search and commands" initial={{ scale: 0.97, y: -8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98 }} transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }} className="glass flex max-h-[70vh] w-full max-w-[580px] flex-col overflow-hidden rounded-2xl !bg-[#10152a]/95">
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search size={19} className="text-faint" />
          <input
            autoFocus value={q} placeholder="Search projects, sections, actions"
            role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={list[i] ? `cmd-${list[i].id}` : undefined}
            onChange={(e) => { setQ(e.target.value); setI(0) }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setI((i + 1) % Math.max(1, list.length)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setI((i - 1 + list.length) % Math.max(1, list.length)) }
              if (e.key === 'Enter') { e.preventDefault(); run(i) }
              if (e.key === 'Tab') e.preventDefault()
            }}
            className="h-14 w-full bg-transparent text-[17px] outline-none placeholder:text-faint"
          />
        </div>
        <ul ref={listRef} id="palette-list" role="listbox" className="scroll-soft p-2">
          {list.map((c, n) => (
            <li key={c.id} role="presentation">
              {!q && c.group !== list[n - 1]?.group && <p className="px-3 pt-3 pb-1 text-[13.5px] font-semibold text-faint">{c.group}</p>}
              <div id={`cmd-${c.id}`} role="option" aria-selected={n === i} onPointerMove={() => n !== i && setI(n)} onClick={() => run(n)} className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-[15.5px] ${n === i ? 'bg-electric/20 text-paper' : 'text-soft'}`}>
                <span className="font-semibold">{c.label}</span>
                {n === i ? <CornerDownLeft size={16} className="text-faint" /> : q ? <span className="text-[13.5px] text-faint">{c.group}</span> : null}
              </div>
            </li>
          ))}
          {!list.length && <li className="px-4 py-8 text-center text-[15.5px] text-soft">Nothing called “{q}” in this room.</li>}
        </ul>
      </motion.div>
    </motion.div>
  )
}
