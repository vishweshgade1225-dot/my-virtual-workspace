import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Volume2, VolumeX } from 'lucide-react'
import { portfolio } from '@/data/portfolio'
import { useStore } from '@/store/useStore'
import { prefersReducedMotion } from '@/utils/device'
import { blip, setSound } from '@/utils/sound'

/** Warm dust drifting through lamplight. Plain 2D canvas, stops when it leaves the page. */
function Dust() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const g = c.getContext('2d')!
    const dots = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.7, s: 0.2 + Math.random() * 0.8, p: Math.random() * 7 }))
    const still = prefersReducedMotion()
    let raf = 0
    const size = () => { c.width = innerWidth * Math.min(devicePixelRatio, 1.5); c.height = innerHeight * Math.min(devicePixelRatio, 1.5) }
    const draw = (t: number) => {
      g.clearRect(0, 0, c.width, c.height)
      for (const d of dots) {
        const x = ((d.x + Math.sin(t * 0.00012 * d.s + d.p) * 0.03 + 1) % 1) * c.width
        const y = ((d.y - t * 0.0000085 * d.s) % 1 + 1) % 1 * c.height
        g.globalAlpha = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(t * 0.0009 * d.s + d.p))
        g.fillStyle = '#ffd6a3'
        g.beginPath(); g.arc(x, y, d.r * (c.width / innerWidth), 0, 7); g.fill()
      }
      if (!still) raf = requestAnimationFrame(draw)
    }
    size()
    draw(0)
    addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden="true" />
}

export function LoadingScreen() {
  const { progress, progressLabel, sceneReady, sound, set } = useStore()
  const p = Math.round(progress)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (sceneReady) btn.current?.focus({ preventScroll: true }) }, [sceneReady])
  const enter = () => { set({ entered: true }); blip('open') }
  const draw = { strokeDasharray: 1, strokeDashoffset: 1 - progress / 100, transition: 'stroke-dashoffset 0.5s cubic-bezier(.22,1,.36,1)' }

  return (
    <motion.div
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 1.1, ease: [0.6, 0, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col bg-[radial-gradient(70%_60%_at_50%_108%,#6b4326_0%,#2a2140_38%,#10142a_68%,#0b0d14_100%)]"
    >
      <Dust />
      <div className="relative grid flex-1 place-items-center px-6">
        <div className="flex w-full max-w-xl flex-col items-center text-center">
          {/* The logo is the progress bar: it draws itself as files arrive. */}
          <svg viewBox="0 0 64 64" className="w-[clamp(120px,24vmin,190px)]" fill="none" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <g opacity="0.13" stroke="#f3efe7"><path d="M12 19l11 27 11-27" /><path d="M52 25a12 12 0 1 0 1 13h-9" /></g>
            <path d="M12 19l11 27 11-27" stroke="#ffb566" pathLength={1} style={draw} />
            <path d="M52 25a12 12 0 1 0 1 13h-9" stroke="#f3efe7" pathLength={1} style={draw} />
          </svg>
          <h1 className="mt-6 text-[clamp(2.3rem,7.4vmin,3.9rem)] leading-none font-extrabold tracking-[-0.03em]">{portfolio.name}</h1>
          <p className="mt-3 text-[clamp(1.02rem,2.4vmin,1.25rem)] text-soft">{portfolio.title}</p>
          <div className="mt-9 grid h-16 w-full place-items-center">
            <AnimatePresence mode="wait" initial={false}>
              {sceneReady ? (
                <motion.button key="go" ref={btn} onClick={enter} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="btn btn-main group !min-h-14 !rounded-2xl !px-7 !text-[17px] shadow-[0_14px_50px_-10px_rgb(255_165_80/0.55)]">
                  Enter My Workspace <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
                </motion.button>
              ) : (
                <motion.div key="load" exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label="Loading the workspace" className="text-center">
                  <span className="font-display text-[30px] leading-none font-bold tabular-nums">{p}%</span>
                  <span className="mt-1.5 block text-[15px] text-soft">{progressLabel}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="relative flex flex-wrap items-center justify-center gap-x-3 gap-y-2 px-5 pb-[calc(max(1.5rem,env(safe-area-inset-bottom))+var(--badge))] sm:justify-between sm:px-8">
        <button onClick={() => { setSound(!sound); set({ sound: !sound }) }} aria-pressed={sound} className="btn btn-ghost">
          {sound ? <Volume2 size={17} /> : <VolumeX size={17} />} {sound ? 'Sound on' : 'Sound off'}
        </button>
        <button onClick={() => set({ view: 'classic', focus: null, item: null })} className="btn btn-ghost">View Classic Portfolio</button>
      </div>
    </motion.div>
  )
}
