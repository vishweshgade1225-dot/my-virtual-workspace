import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { portfolio, projectsForSkill } from '@/data/portfolio'
import { useStore } from '@/store/useStore'
import { Shot } from '@/ui/bits'
import { TechIcon, techColor } from '@/ui/icons'

export function SkillsSection() {
  const [group, setGroup] = useState(portfolio.skills[0].id)
  const [skill, setSkill] = useState(portfolio.skills[0].skills[0])
  const open = useStore((s) => s.open)
  const g = portfolio.skills.find((x) => x.id === group)!
  const used = projectsForSkill(skill)
  const color = techColor(skill)
  return (
    <div className="@container h-full bg-[radial-gradient(120%_90%_at_80%_0%,#1b2450,#0b0d14_62%)]">
      <div className="flex h-full flex-col @5xl:grid @5xl:grid-cols-[220px_1fr_330px]">
        <nav aria-label="Skill categories" className="shrink-0 border-line p-4 @5xl:border-r @5xl:p-5">
          <h2 className="mb-3 px-2 text-[26px] font-bold tracking-tight @5xl:mb-5">Skills</h2>
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] @5xl:grid">
            {portfolio.skills.map((x) => (
              <button key={x.id} aria-pressed={x.id === group} onClick={() => { setGroup(x.id); setSkill(x.skills[0]) }} className={`relative shrink-0 rounded-lg px-3 py-2 text-left text-[15.5px] font-semibold whitespace-nowrap transition-colors @5xl:py-2.5 ${x.id === group ? 'text-paper' : 'text-faint hover:text-paper'}`}>
                {x.id === group && <motion.span layoutId="skill-group" className="absolute inset-0 rounded-lg bg-electric/20 ring-1 ring-electric/50" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                <span className="relative">{x.label}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="min-h-0 flex-1 scroll-soft px-5 pb-6 @5xl:p-7">
          <AnimatePresence mode="wait">
            <motion.div key={group} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
              <p className="mb-4 text-[17px] text-soft @5xl:mb-6">{g.blurb}</p>
              <ul className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @5xl:gap-4">
                {g.skills.map((s, i) => {
                  const on = s === skill
                  const n = projectsForSkill(s).length
                  return (
                    <motion.li key={s} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.045, duration: 0.3 }}>
                      <button onClick={() => setSkill(s)} aria-pressed={on} className={`flex size-full flex-col items-start gap-3 rounded-xl border p-4 @5xl:gap-6 @5xl:p-6 text-left transition-colors ${on ? 'bg-raised' : 'border-line bg-navy/60 hover:bg-raised'}`} style={on ? { borderColor: techColor(s) } : undefined}>
                        <span style={{ color: techColor(s), animation: `float-tech ${3.2 + (i % 3) * 0.5}s ease-in-out ${i * -0.7}s infinite` }}><TechIcon name={s} size={36} /></span>
                        <span>
                          <span className="block text-[16.5px] font-semibold">{s}</span>
                          <span className="text-[13.5px] text-faint">{n ? `${n} project${n > 1 ? 's' : ''}` : 'In the toolkit'}</span>
                        </span>
                      </button>
                    </motion.li>
                  )
                })}
              </ul>
              {/* On narrow screens the related projects follow the tiles */}
              <div className="mt-7 @5xl:hidden"><Related /></div>
            </motion.div>
          </AnimatePresence>
        </div>

        <aside aria-live="polite" className="hidden min-h-0 scroll-soft border-l border-line bg-night/45 p-6 @5xl:block"><Related /></aside>
      </div>
    </div>
  )

  function Related() {
    return (
      <>
        <div className="flex items-center gap-3" style={{ color }}><TechIcon name={skill} size={26} /><h3 className="text-[21px] font-bold text-paper">{skill}</h3></div>
        {used.length ? (
          <>
            <p className="mt-2 mb-4 text-[15px] text-soft">Used in {used.length === 1 ? 'one project' : `${used.length} projects`}</p>
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
              {used.map((p) => (
                <li key={p.id}>
                  <button onClick={() => open('projects', p.id)} className="group flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-raised">
                    <span className="@container h-12 w-18 shrink-0 overflow-hidden rounded-md [&_span:last-child]:hidden"><Shot project={p} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold">{p.title}</span><span className="block truncate text-[13.5px] text-faint">{p.category}</span></span>
                    <ArrowRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-amber" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-3 text-[15px] leading-relaxed text-soft">In my toolkit, though none of the projects shown here use it yet.</p>
        )}
      </>
    )
  }
}
