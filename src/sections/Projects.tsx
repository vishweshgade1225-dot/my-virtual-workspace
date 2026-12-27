import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ChevronLeft, ChevronRight, Info } from 'lucide-react'
import { portfolio, projectById } from '@/data/portfolio'
import type { Project, ProjectCategory } from '@/data/types'
import { useStore } from '@/store/useStore'
import { ExtLink, Shot, Tech } from '@/ui/bits'

const ALL = 'All'
const cats = [ALL, ...new Set(portfolio.projects.map((p) => p.category))] as (typeof ALL | ProjectCategory)[]

function CaseStudy({ p, onBack, onStep }: { p: Project; onBack: () => void; onStep: (d: 1 | -1) => void }) {
  const [shot, setShot] = useState(0)
  const n = p.screenshots?.length ?? 0
  return (
    <motion.article key={p.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 @3xl:px-7">
        <button onClick={onBack} className="btn btn-ghost !min-h-9 !px-3"><ArrowLeft size={16} /> All projects</button>
        <div className="flex gap-2">
          <button onClick={() => onStep(-1)} aria-label="Previous project" className="btn btn-ghost !min-h-9 !px-2.5"><ChevronLeft size={17} /></button>
          <button onClick={() => onStep(1)} aria-label="Next project" className="btn btn-ghost !min-h-9 !px-2.5"><ChevronRight size={17} /></button>
        </div>
      </div>
      <div className="grid min-h-0 flex-1 content-start gap-6 scroll-soft p-5 @3xl:grid-cols-[1.12fr_1fr] @3xl:gap-8 @3xl:p-7">
        <div>
          <figure>
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-line bg-raised"><Shot key={shot} project={p} index={shot} /></div>
            {n > 0 && <figcaption className="mt-2.5 text-[14px] text-faint">{p.screenshots![shot].caption}</figcaption>}
          </figure>
          {n > 1 && (
            <div className="mt-3 flex gap-2.5">
              {p.screenshots!.map((s, i) => (
                <button key={s.src} onClick={() => setShot(i)} aria-label={`Show: ${s.caption}`} aria-pressed={i === shot} className={`h-14 w-22 overflow-hidden rounded-lg border-2 transition ${i === shot ? 'border-amber' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                  <img src={s.src} alt="" className="size-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
          {p.results && (
            <div className="mt-6 rounded-xl bg-raised p-5">
              <h4 className="font-semibold text-amber">What came out of it</h4>
              <ul className="mt-2.5 grid gap-2 text-[15.5px] leading-relaxed">{p.results.map((r) => <li key={r}>{r}</li>)}</ul>
            </div>
          )}
        </div>
        <div>
          <h3 className="text-[clamp(1.6rem,4cqw,2.3rem)] leading-[1.08] font-bold tracking-tight">{p.title}</h3>
          <p className="mt-2 text-[17px] text-violet">{p.tagline}</p>
          {p.role && <p className="mt-2 text-[15px] text-soft">{p.role}</p>}
          <div className="mt-4 flex flex-wrap gap-2.5">
            {p.demo && <ExtLink href={p.demo} main>Live demo</ExtLink>}
            {p.github && <ExtLink href={p.github} github>Source code</ExtLink>}
          </div>
          <p className="mt-5 text-[16px] leading-relaxed">{p.summary}</p>
          {p.problem && <><h4 className="mt-5 font-semibold text-amber">The problem</h4><p className="mt-1.5 text-[15.5px] leading-relaxed text-soft">{p.problem}</p></>}
          {p.process && (
            <>
              <h4 className="mt-5 font-semibold text-amber">How it was built</h4>
              <ul className="mt-1.5 grid gap-2 text-[15.5px] leading-relaxed text-soft">{p.process.map((s) => <li key={s} className="border-l-2 border-electric/50 pl-3">{s}</li>)}</ul>
            </>
          )}
          <div className="mt-5 flex flex-wrap gap-1.5">{p.tech.map((t) => <Tech key={t} name={t} />)}</div>
          {p.note && <p className="mt-4 flex gap-2 text-[14px] leading-relaxed text-faint"><Info size={16} className="mt-0.5 shrink-0" />{p.note}</p>}
        </div>
      </div>
    </motion.article>
  )
}

export function ProjectsSection() {
  const item = useStore((s) => s.item)
  const set = useStore((s) => s.set)
  const [cat, setCat] = useState<(typeof cats)[number]>(ALL)
  const list = useMemo(() => portfolio.projects.filter((p) => cat === ALL || p.category === cat), [cat])
  const open = item ? projectById(item) : undefined
  const lastScroll = useRef(0)
  const step = (d: 1 | -1) => {
    const pool = list.some((p) => p.id === item) ? list : portfolio.projects
    const i = pool.findIndex((p) => p.id === item)
    set({ item: pool[(i + d + pool.length) % pool.length].id })
  }
  return (
    <div className="@container h-full bg-night">
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <CaseStudy key={open.id} p={open} onBack={() => set({ item: null })} onStep={step} />
        ) : (
          <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex h-full flex-col">
            <div className="flex flex-col justify-between gap-x-6 gap-y-3 @3xl:flex-row @3xl:items-center px-5 pt-5 pb-4 @3xl:px-7">
              <h2 className="text-[clamp(1.5rem,4cqw,2rem)] font-bold tracking-tight">Projects</h2>
              <div role="group" aria-label="Filter projects" className="-mx-5 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] @3xl:mx-0 @3xl:px-0">
                {cats.map((c) => (
                  <button key={c} onClick={() => setCat(c)} aria-pressed={c === cat} className={`relative shrink-0 rounded-lg px-3 py-1.5 whitespace-nowrap text-[14.5px] font-semibold transition-colors ${c === cat ? 'text-[#211403]' : 'text-soft hover:text-paper'}`}>
                    {c === cat && <motion.span layoutId="proj-cat" className="absolute inset-0 rounded-lg bg-amber" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                    <span className="relative">{c}</span>
                  </button>
                ))}
              </div>
            </div>
            <div ref={(el) => { if (el) el.scrollTop = lastScroll.current }} onScroll={(e) => { lastScroll.current = e.currentTarget.scrollTop }} className="min-h-0 flex-1 scroll-soft px-5 pb-6 @3xl:px-7">
              <motion.ul layout className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {list.map((p) => (
                    <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.28 }}>
                      <button onClick={() => set({ item: p.id })} className="group block size-full overflow-hidden rounded-xl border border-line bg-navy text-left transition-colors hover:border-electric/60">
                        <span className="block aspect-[16/9] overflow-hidden"><Shot project={p} className="transition-transform duration-500 ease-out-soft group-hover:scale-[1.04]" /></span>
                        <span className="block p-4">
                          <span className="block font-display text-[18.5px] leading-tight font-bold">{p.title}</span>
                          <span className="mt-1.5 block text-[15px] leading-snug text-soft">{p.tagline}</span>
                          <span className="mt-3 block text-[13.5px] text-faint">{p.tech.slice(0, 4).join(', ')}</span>
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
