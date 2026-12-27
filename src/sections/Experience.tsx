import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { portfolio } from '@/data/portfolio'
import { NeedsInfo, Tech } from '@/ui/bits'

export function ExperienceSection() {
  const [i, setI] = useState(0)
  const e = portfolio.experience[i]
  return (
    <div className="@container h-full bg-[radial-gradient(110%_90%_at_0%_100%,#2a2153,#0b0d14_60%)]">
      <div className="flex h-full flex-col @3xl:grid @3xl:grid-cols-[minmax(270px,0.72fr)_1.3fr]">
        <div className="shrink-0 border-line p-5 @3xl:min-h-0 @3xl:scroll-soft @3xl:border-r @3xl:p-8">
          <h2 className="mb-4 text-[clamp(1.6rem,4cqw,2.1rem)] font-bold tracking-tight @3xl:mb-7">Experience</h2>
          <ol className="relative flex gap-2 overflow-x-auto [scrollbar-width:none] @3xl:grid @3xl:gap-1.5 @3xl:before:absolute @3xl:before:top-6 @3xl:before:bottom-6 @3xl:before:left-[11px] @3xl:before:w-0.5 @3xl:before:bg-violet/25">
            {portfolio.experience.map((x, k) => (
              <li key={x.id} className="shrink-0">
                <button onClick={() => setI(k)} aria-pressed={k === i} className={`relative flex w-full items-start gap-4 rounded-xl p-3 text-left transition-colors @3xl:p-0 @3xl:py-3 ${k === i ? 'bg-raised @3xl:bg-transparent' : 'hover:text-paper'}`}>
                  <span className="relative mt-1.5 hidden size-6 shrink-0 place-items-center @3xl:grid">
                    <span className={`size-3 rounded-full transition-colors ${k === i ? 'bg-amber' : 'bg-violet/70'}`} />
                    {k === i && <motion.span layoutId="exp-dot" className="absolute inset-0 rounded-full ring-2 ring-amber" />}
                  </span>
                  <span>
                    <span className={`block text-[17px] font-semibold ${k === i ? 'text-paper' : 'text-soft'}`}>{x.company}</span>
                    <span className="block text-[14.5px] text-faint">{x.role}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="min-h-0 flex-1 scroll-soft p-5 @3xl:grid @3xl:items-center @3xl:p-14">
          <AnimatePresence mode="wait">
            <motion.article key={e.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
              <h3 className="text-[clamp(1.7rem,5cqw,2.6rem)] leading-[1.06] font-bold tracking-tight">{e.role}</h3>
              <p className="mt-2 text-[19px] text-violet">{e.company}</p>
              <p className="mt-3 flex flex-wrap items-center gap-2.5 text-[15px] text-soft"><span>{e.kind}</span>{e.period ? <span>{e.period}</span> : <NeedsInfo>Dates to be added</NeedsInfo>}</p>
              <p className="mt-6 max-w-[56ch] text-[18px] leading-relaxed">{e.summary}</p>
              <ul className="mt-5 grid max-w-[60ch] gap-3 text-[16px] leading-relaxed text-soft">{e.responsibilities.map((r) => <li key={r} className="border-l-2 border-violet/50 pl-4">{r}</li>)}</ul>
              {e.achievements?.length ? <><h4 className="mt-6 font-semibold text-amber">Achievements</h4><ul className="mt-2 grid gap-2 text-[16px]">{e.achievements.map((a) => <li key={a}>{a}</li>)}</ul></> : null}
              <div className="mt-7 flex flex-wrap gap-1.5">{e.tech.map((t) => <Tech key={t} name={t} />)}</div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
