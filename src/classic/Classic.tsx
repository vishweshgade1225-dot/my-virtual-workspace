import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Box, Download, Mail, X } from 'lucide-react'
import { portfolio as P } from '@/data/portfolio'
import type { Project } from '@/data/types'
import { useStore } from '@/store/useStore'
import { deviceInfo } from '@/utils/device'
import { mailto } from '@/utils/contact'
import { portraitImage } from '@/utils/placeholders'
import { ContactForm } from '@/ui/ContactForm'
import { GithubIcon, LinkedinIcon, Monogram, TechIcon } from '@/ui/icons'
import { Shot } from '@/ui/bits'
import './classic.css'

const NAV = [['work', 'Projects'], ['skills', 'Skills'], ['experience', 'Experience'], ['about', 'About'], ['contact', 'Contact']] as const
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
const Todo = ({ children }: { children: string }) => <span className="c-todo">{children}</span>

function CaseDialog({ p, onClose }: { p: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()} aria-label={p.title} className="c-dialog">
      <div className="p-6 sm:p-10">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-[clamp(1.7rem,4vw,2.5rem)] leading-[1.06] font-bold tracking-tight">{p.title}</h3>
          <button onClick={() => ref.current?.close()} aria-label="Close" className="c-icon"><X size={20} /></button>
        </div>
        <p className="mt-2 text-[19px] text-[var(--c-blue)]">{p.tagline}</p>
        {p.role && <p className="mt-1 text-[var(--c-soft)]">{p.role}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          {p.demo && <a className="c-btn c-main" href={p.demo} target="_blank" rel="noopener noreferrer">Live demo</a>}
          {p.github && <a className="c-btn" href={p.github} target="_blank" rel="noopener noreferrer"><GithubIcon size={17} /> Source code</a>}
        </div>
        <p className="mt-6 max-w-[65ch] text-[17px] leading-relaxed">{p.summary}</p>
        {p.screenshots?.map((s) => <figure key={s.src} className="mt-6"><img src={s.src} alt={s.caption} loading="lazy" className="w-full rounded-xl border border-[var(--c-line)]" /><figcaption className="mt-2 text-[15px] text-[var(--c-soft)]">{s.caption}</figcaption></figure>)}
        <div className="mt-8 grid max-w-[65ch] gap-6 text-[16.5px] leading-relaxed">
          {p.problem && <div><h4 className="c-h4">The problem</h4><p>{p.problem}</p></div>}
          {p.process && <div><h4 className="c-h4">How it was built</h4><ul className="c-list">{p.process.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          {p.results && <div><h4 className="c-h4">What came out of it</h4><ul className="c-list">{p.results.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          <p className="text-[var(--c-soft)]">Built with {p.tech.join(', ')}.</p>
          {p.note && <p className="text-[15px] text-[var(--c-soft)]">{p.note}</p>}
        </div>
      </div>
    </dialog>
  )
}

export default function Classic() {
  const set = useStore((s) => s.set)
  const [open, setOpen] = useState<Project | null>(null)
  const [cat, setCat] = useState('All')
  const webgl = deviceInfo().webgl
  const photo = useMemo(() => P.profileImage || portraitImage(), [])
  const cats = ['All', ...new Set(P.projects.map((p) => p.category))]
  const list = P.projects.filter((p) => cat === 'All' || p.category === cat)
  const [all, setAll] = useState(false)
  const shown = all || cat !== 'All' ? list : list.slice(0, 7)
  const enter = () => set({ view: 'room' })

  return (
    <div className="c-page">
      <header className="c-top">
        <div className="c-wrap flex h-16 items-center justify-between gap-4">
          <button onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label={`${P.name}, back to top`} className="flex items-center gap-2.5 text-white"><Monogram size={36} /></button>
          <nav aria-label="Sections" className="flex gap-1 max-md:hidden">{NAV.map(([id, l]) => <button key={id} onClick={() => jump(id)} className="rounded-lg px-3 py-2 text-[15.5px] font-semibold text-white/80 hover:bg-white/10 hover:text-white">{l}</button>)}</nav>
          {webgl && <button onClick={enter} className="c-btn c-room"><Box size={17} /> Enter the 3D room</button>}
        </div>
      </header>

      <main>
        <section className="c-hero">
          <img src="/room.webp" alt="" className="c-hero-img" fetchPriority="high" />
          <div className="c-wrap relative">
            <h1 className="text-[clamp(3rem,9vw,6.6rem)] leading-[0.92] font-extrabold tracking-[-0.04em]">{P.name}</h1>
            <p className="mt-6 max-w-[24ch] text-[clamp(1.35rem,2.7vw,2rem)] leading-[1.22] text-white/90">{P.headline}</p>
            <p className="mt-5 text-[17px] text-white/80">{P.title}{P.availability.open && <>. <span className="text-[#8af0c4]">{P.availability.label}</span></>}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={P.resume.path} download={P.resume.fileName} className="c-btn c-main"><Download size={18} /> Résumé</a>
              <button onClick={() => jump('work')} className="c-btn c-ghost">See projects</button>
              <a href={mailto()} className="c-btn c-ghost"><Mail size={17} /> Email</a>
              <a href={P.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="c-btn c-ghost !px-3.5"><GithubIcon size={19} /></a>
              <a href={P.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="c-btn c-ghost !px-3.5"><LinkedinIcon size={19} /></a>
            </div>
            {!webgl && <p className="mt-6 max-w-[52ch] text-[15px] text-white/75">There is a 3D version of this portfolio too, but this browser has WebGL switched off.</p>}
          </div>
        </section>

        <section id="work" className="c-wrap c-sec">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <h2 className="c-h2">Projects</h2>
            <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-1.5">{cats.map((c) => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)} className="c-tab">{c}</button>)}</div>
          </div>
          <ul className="c-grid">
            {shown.map((p, i) => (
              <li key={p.id} className={i === 0 && list.length > 3 ? 'c-lead' : ''}>
                <button onClick={() => setOpen(p)} className="c-card group">
                  <span className="c-shot @container"><Shot project={p} className="transition-transform duration-500 group-hover:scale-[1.025]" /></span>
                  <span className="c-body">
                    <span className="block font-display text-[1.45em] leading-tight font-bold tracking-tight">{p.title}</span>
                    <span className="mt-2 block text-[1.03em] text-[var(--c-soft)]">{i === 0 && list.length > 3 ? p.summary : p.tagline}</span>
                    <span className="mt-4 flex items-center gap-2 font-semibold text-[var(--c-blue)]">Read the case study <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" /></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {shown.length < list.length && <button onClick={() => setAll(true)} className="c-btn mt-12">Show all {list.length} projects</button>}
        </section>

        <section id="skills" className="c-band">
          <div className="c-wrap c-sec">
            <h2 className="c-h2">Skills</h2>
            <dl className="mt-10 grid gap-x-10">
              {P.skills.map((g) => (
                <div key={g.id} className="grid gap-3 border-t border-[var(--c-line)] py-5 md:grid-cols-[240px_1fr]">
                  <dt className="text-[19px] font-bold">{g.label}</dt>
                  <dd className="flex flex-wrap gap-x-6 gap-y-3">{g.skills.map((s) => <span key={s} className="inline-flex items-center gap-2 text-[17px]"><span className="text-[var(--c-blue)]"><TechIcon name={s} size={19} /></span>{s}</span>)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="experience" className="c-wrap c-sec grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="c-h2">Experience</h2>
            <ol className="mt-9 grid gap-8">
              {P.experience.map((e) => (
                <li key={e.id}>
                  <h3 className="text-[21px] leading-tight font-bold">{e.role}</h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--c-blue)]">{e.company}{e.company !== e.kind && <span className="text-[var(--c-soft)]">{e.kind}</span>}{e.period ? <span className="text-[var(--c-soft)]">{e.period}</span> : <Todo>Dates to be added</Todo>}</p>
                  <p className="mt-2 leading-relaxed">{e.summary}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="c-h2">Education</h2>
            <ol className="mt-9 grid gap-8">
              {P.education.map((e) => (
                <li key={e.id}>
                  <h3 className="text-[21px] leading-tight font-bold">{e.institution}</h3>
                  <p className="mt-1 text-[var(--c-blue)]">{e.degree}</p>
                  <p className="mt-1 text-[var(--c-soft)]">{e.period}{e.detail && `. ${e.detail}`}</p>
                  {!!e.coursework?.length && <p className="mt-2 leading-relaxed">Coursework: {e.coursework.join(', ')}.</p>}
                  {!!e.fundamentals?.length && <p className="mt-2 leading-relaxed">CS fundamentals: {e.fundamentals.join(', ')}.</p>}
                </li>
              ))}
            </ol>
            <h3 className="mt-12 text-[26px] font-bold tracking-tight">Certificates</h3>
            <ul className="mt-5 grid gap-6">
              {P.certifications.map((c) => (
                <li key={c.id} className="flex items-start gap-4">
                  {c.image && <a href={c.image} target="_blank" rel="noopener noreferrer" aria-label={`View certificate: ${c.title}, ${c.issuer}`} className="shrink-0"><img src={c.image} alt="" loading="lazy" width={132} height={93} className="w-[132px] rounded-md border border-black/10" /></a>}
                  <div>
                    <p className="font-semibold">{c.title}</p>
                    <p className="text-[var(--c-soft)]">{c.issuer}{c.date && `, ${c.date}`} {!c.date && !c.image && <Todo>Date to be added</Todo>}</p>
                    <p className="mt-1">{c.credentialUrl ? <a href={c.credentialUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--c-blue)] underline">Verify credential</a> : c.credentialId ? `Certificate ID ${c.credentialId}` : <Todo>Verification link to be added</Todo>}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="about" className="c-band">
          <div className="c-wrap c-sec grid items-start gap-10 md:grid-cols-[280px_1fr]">
            <div><img src={photo} alt={P.profileImage ? P.name : 'Illustrated placeholder portrait'} className="w-full max-w-[280px] rounded-2xl" />{!P.profileImage && <p className="mt-3"><Todo>Photo to be added</Todo></p>}</div>
            <div className="max-w-[62ch]">
              <h2 className="c-h2">About</h2>
              {P.about.map((t, i) => <p key={t} className={i ? 'mt-4 text-[17px] leading-relaxed text-[var(--c-soft)]' : 'mt-7 text-[22px] leading-snug'}>{t}</p>)}
              <h3 className="mt-9 text-[20px] font-bold">Where I’m heading</h3>
              <ul className="c-list mt-3 text-[17px]">{P.goals.map((g) => <li key={g}>{g}</li>)}</ul>
            </div>
          </div>
        </section>

        <section id="contact" className="c-contact">
          <div className="c-wrap c-sec grid gap-12 md:grid-cols-2">
            <div>
              <h2 className="c-h2">Let’s talk</h2>
              <p className="mt-6 max-w-[38ch] text-[19px] leading-relaxed text-white/85">{P.availability.open ? `${P.availability.label}. ` : ''}Tell me what you’re working on and I’ll reply by email.</p>
              <a href={mailto()} className="mt-7 inline-block text-[clamp(1.1rem,2.3vw,1.5rem)] font-semibold break-all underline decoration-[#ffb566] decoration-2 underline-offset-6">{P.email}</a>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={P.social.github} target="_blank" rel="noopener noreferrer" className="c-btn c-ghost"><GithubIcon size={18} /> GitHub</a>
                <a href={P.social.linkedin} target="_blank" rel="noopener noreferrer" className="c-btn c-ghost"><LinkedinIcon size={18} /> LinkedIn</a>
              </div>
            </div>
            <ContactForm rows={5} />
          </div>
        </section>
      </main>
      {open && <CaseDialog p={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
