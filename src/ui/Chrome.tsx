import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Coffee, Command, Info, LayoutList, Maximize, Menu, Minimize, Moon, RotateCcw, Sun, Volume2, VolumeX, X } from 'lucide-react'
import { portfolio } from '@/data/portfolio'
import { useStore } from '@/store/useStore'
import { HOTSPOTS } from '@/scene/hotspots'
import { hotspotNodes } from '@/scene/camera/hotspotNodes'
import { backToRoom, canFullscreen, flipLamp, goTo, sipCoffee, toggleFullscreen } from '@/utils/actions'
import { setSound } from '@/utils/sound'
import { Monogram } from './icons'
import { SECTIONS } from './sectionsMeta'

const spring = { type: 'spring', stiffness: 380, damping: 34 } as const

function Tip({ text, side = 'top', children }: { text: string; side?: 'top' | 'bottom' | 'left'; children: ReactNode }) {
  const at = { top: 'bottom-full left-1/2 -translate-x-1/2 mb-2.5 translate-y-1', bottom: 'top-full left-1/2 -translate-x-1/2 mt-2.5 -translate-y-1', left: 'right-full top-1/2 -translate-y-1/2 mr-2.5 translate-x-1' }[side]
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span aria-hidden="true" className={`pointer-events-none absolute z-10 rounded-lg bg-paper px-2.5 py-1 text-[13.5px] font-semibold whitespace-nowrap text-night opacity-0 transition duration-200 ease-out-soft group-hover/tip:opacity-100 group-has-focus-visible/tip:opacity-100 max-md:hidden ${at}`}>{text}</span>
    </span>
  )
}

const IconBtn = ({ label, onClick, pressed, side = 'bottom', children }: { label: string; onClick: () => void; pressed?: boolean; side?: 'bottom' | 'left'; children: ReactNode }) => (
  <Tip text={label} side={side}>
    <button onClick={onClick} aria-label={label} aria-pressed={pressed} className="grid size-10 place-items-center rounded-xl text-soft transition-colors hover:bg-white/10 hover:text-paper">{children}</button>
  </Tip>
)

export function TopBar({ compact }: { compact: boolean }) {
  const { focus, sound, theme, set } = useStore()
  const [full, setFull] = useState(false)
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const side = compact ? 'left' : 'bottom'
  const controls = (
    <div className={`glass pointer-events-auto flex rounded-2xl p-1 ${compact ? 'flex-col' : ''}`}>
      <IconBtn side={side} label={sound ? 'Mute sound' : 'Turn sound on'} pressed={sound} onClick={() => { setSound(!sound); set({ sound: !sound }) }}>{sound ? <Volume2 size={19} /> : <VolumeX size={19} />}</IconBtn>
      <IconBtn side={side} label={theme === 'night' ? 'Switch to day' : 'Switch to night'} onClick={flipLamp}>{theme === 'night' ? <Moon size={19} /> : <Sun size={19} />}</IconBtn>
      {canFullscreen() && <IconBtn side={side} label={full ? 'Leave full screen' : 'Full screen'} onClick={toggleFullscreen}>{full ? <Minimize size={18} /> : <Maximize size={18} />}</IconBtn>}
      {!focus && <IconBtn side={side} label="Reset camera" onClick={() => set({ resetNonce: useStore.getState().resetNonce + 1 })}><RotateCcw size={18} /></IconBtn>}
    </div>
  )
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-3 sm:px-7 sm:pt-4">
      <AnimatePresence mode="wait" initial={false}>
        {focus ? (
          <motion.button key="back" initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.2 }} onClick={backToRoom} className="glass pointer-events-auto btn !min-h-12 !rounded-2xl hover:!bg-raised">
            <ArrowLeft size={18} /> Back to Room <kbd className="ml-1 rounded-md bg-white/10 px-1.5 py-0.5 font-sans text-[12.5px] font-medium text-soft max-md:hidden">Esc</kbd>
          </motion.button>
        ) : (
          <motion.div key="id" initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.2 }} className="flex min-h-12 items-center gap-2.5">
            <Monogram size={compact ? 36 : 44} />
            <div className="[text-shadow:0_1px_14px_rgb(5_7_18/0.75)]">
              <p className="font-display text-[17px] leading-tight font-bold tracking-tight whitespace-nowrap sm:text-[19px]">{portfolio.name}</p>
              {portfolio.availability.open && (
                <p className="mt-0.5 flex items-center gap-2 text-[14px] text-paper/90 max-[420px]:hidden">
                  <span className="relative grid size-2 place-items-center"><span className="absolute size-2 rounded-full bg-ok" style={{ animation: 'pulse-dot 2.4s ease-out infinite' }} /><span className="size-2 rounded-full bg-ok" /></span>
                  {portfolio.availability.label}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex items-start gap-2.5 max-[859px]:flex-col max-[859px]:items-end">
        {!compact && controls}
        {!(compact && focus) && <button onClick={() => set({ view: 'classic', focus: null, item: null })} className="glass pointer-events-auto btn !min-h-12 !rounded-2xl hover:!bg-raised max-[480px]:!px-3 max-[480px]:!text-[13.5px]">
          <LayoutList size={17} className="max-[480px]:hidden" /> View Classic Portfolio
        </button>}
        {compact && !focus && controls}
      </div>
    </header>
  )
}

export function Dock({ compact }: { compact: boolean }) {
  const set = useStore((s) => s.set)
  const mac = /mac|iphone|ipad/i.test(navigator.userAgent)
  const show = compact ? SECTIONS.filter((s) => ['projects', 'skills', 'resume', 'contact'].includes(s.id)) : SECTIONS
  return (
    <motion.nav aria-label="Workspace" initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }} transition={spring} className="fixed inset-x-0 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+var(--lift))] z-30 mx-auto w-fit max-w-[calc(100vw-24px)]">
      <div className="glass flex items-center gap-0.5 rounded-[20px] p-1.5">
        {show.map(({ id, label, Icon }) =>
          compact ? (
            <button key={id} onClick={() => goTo(id)} className="flex w-[68px] flex-col items-center gap-1 rounded-2xl py-2 text-[12.5px] font-semibold text-soft active:bg-white/10"><Icon size={21} />{label}</button>
          ) : (
            <Tip key={id} text={label}>
              <motion.button whileHover={{ y: -5, scale: 1.1 }} whileTap={{ scale: 0.94 }} transition={{ type: 'spring', stiffness: 480, damping: 22 }} onClick={() => goTo(id)} onPointerEnter={() => set({ hovered: id })} onPointerLeave={() => set({ hovered: null })} aria-label={label} className="grid size-11 place-items-center rounded-[14px] text-soft transition-colors hover:bg-white/10 hover:text-amber"><Icon size={21} /></motion.button>
            </Tip>
          ),
        )}
        {compact ? (
          <button onClick={() => set({ palette: true })} className="flex w-[60px] flex-col items-center gap-1 rounded-2xl py-2 text-[12.5px] font-semibold text-soft active:bg-white/10"><Menu size={21} />More</button>
        ) : (
          <>
            <span className="mx-1.5 h-7 w-px bg-line" />
            <button onClick={() => set({ palette: true })} aria-label="Search and commands" className="flex h-11 items-center gap-1.5 rounded-[14px] px-3 text-[14.5px] font-semibold text-soft transition-colors hover:bg-white/10 hover:text-paper">{mac ? <Command size={15} /> : 'Ctrl'} K</button>
          </>
        )}
      </div>
    </motion.nav>
  )
}

/** Dots that float over the real objects, moved each frame by HotspotProjector. */
export function Hotspots() {
  const hovered = useStore((s) => s.hovered)
  const set = useStore((s) => s.set)
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {HOTSPOTS.map((h) => {
        const on = hovered === h.id
        const act = () => (h.id === 'coffee' ? sipCoffee() : h.id === 'lamp' ? flipLamp() : goTo(h.id as Parameters<typeof goTo>[0]))
        return (
          <div key={h.id} ref={(el) => { if (el) hotspotNodes.set(h.id, el); else hotspotNodes.delete(h.id) }} className={`absolute top-0 left-0 will-change-transform ${on ? 'z-10' : ''}`}>
            <button
              onClick={act}
              onPointerEnter={(e) => e.pointerType !== 'touch' && set({ hovered: h.id })}
              onPointerLeave={() => set({ hovered: null })}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && set({ hovered: h.id })}
              onBlur={() => set({ hovered: null })}
              aria-label={`${h.label}: ${h.hint}`}
              className="pointer-events-auto absolute grid size-8 -translate-1/2 place-items-center rounded-full"
            >
              <span className={`absolute size-2.5 rounded-full bg-amber ${on ? 'hidden' : ''}`} style={{ animation: 'pulse-dot 3.2s ease-out infinite' }} />
              <span className={`size-2.5 rounded-full border-2 border-amber transition-all duration-200 ${on ? 'scale-150 bg-night' : 'bg-amber'}`} />
            </button>
            <AnimatePresence>
              {on && (
                <motion.span initial={{ opacity: 0, y: 6, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 4, x: '-50%' }} transition={{ duration: 0.16 }} className="glass absolute bottom-5 left-0 rounded-xl px-3 py-1.5 text-center whitespace-nowrap">
                  <span className="block text-[15.5px] leading-tight font-bold">{h.label}</span>
                  <span className="block text-[13px] leading-tight text-soft">{h.hint}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </motion.div>
  )
}

export function Tutorial() {
  const set = useStore((s) => s.set)
  const touch = window.matchMedia('(pointer: coarse)').matches
  const done = () => {
    try { localStorage.setItem('vg-tutorial', '1') } catch { /* private mode */ }
    set({ tutorial: false })
  }
  const tips = touch
    ? [['Tap', 'anything with an amber dot'], ['Drag', 'to look around'], ['Pinch', 'to get closer']]
    : [['Click', 'anything with an amber dot'], ['Drag', 'to look around, scroll to lean in'], ['Esc', 'brings you back here']]
  return (
    <motion.aside aria-label="How this works" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ ...spring, delay: 0.1 }} className="glass fixed inset-x-3 bottom-[calc(7rem+var(--lift))] z-30 mx-auto max-w-[400px] rounded-2xl p-5 sm:bottom-[calc(6rem+var(--lift))]">
      <h2 className="text-[20px] font-bold">Make yourself at home</h2>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15.5px]">{tips.map(([k, v]) => <div key={k} className="contents"><dt className="font-bold text-amber">{k}</dt><dd className="text-soft">{v}</dd></div>)}</dl>
      <button onClick={done} className="btn btn-main mt-4 w-full">Got it</button>
    </motion.aside>
  )
}

export function Toast() {
  const toast = useStore((s) => s.toast)
  const set = useStore((s) => s.set)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => set({ toast: null }), 3500 + toast.text.length * 45)
    return () => clearTimeout(t)
  }, [toast, set])
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-[calc(7rem+var(--lift))] z-40 flex justify-center sm:bottom-[calc(6rem+var(--lift))]">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={spring} className="glass pointer-events-auto flex max-w-[460px] items-start gap-3 rounded-2xl py-3.5 pr-2.5 pl-4">
            <span className="mt-0.5 text-amber">{toast.kind === 'coffee' ? <Coffee size={20} /> : <Info size={20} />}</span>
            <p className="text-[15.5px] leading-snug">{toast.text}</p>
            <button onClick={() => set({ toast: null })} aria-label="Dismiss" className="grid size-7 shrink-0 place-items-center rounded-lg text-faint hover:bg-white/10 hover:text-paper"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
