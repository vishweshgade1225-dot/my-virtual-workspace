import { useState, type ReactNode } from 'react'
import { AlertCircle, ArrowUpRight, Check, PencilLine } from 'lucide-react'
import type { Project } from '@/data/types'
import { GithubIcon, TechIcon, techColor } from './icons'

/** Amber note wherever the owner still has to supply something. Impossible to mistake for real content. */
export const NeedsInfo = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-amber/50 px-2 py-0.5 text-[13px] text-amber">
    <PencilLine size={13} aria-hidden="true" />
    {children}
  </span>
)

export const Tech = ({ name }: { name: string }) => (
  <span className="chip">
    <span style={{ color: techColor(name) }}><TechIcon name={name} size={13} /></span>
    {name}
  </span>
)

export const ExtLink = ({ href, children, main, github }: { href: string; children: ReactNode; main?: boolean; github?: boolean }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={`btn ${main ? 'btn-main' : 'btn-ghost'}`}>
    {github && <GithubIcon size={16} />}
    {children}
    {!github && <ArrowUpRight size={16} aria-hidden="true" />}
  </a>
)

const GLYPH: Record<Project['category'], string> = { 'AI & ML': 'AI', 'Data & Analytics': 'Data', Web: 'Web', Systems: 'OS' }

/** Screenshot, or a typographic cover when a project has none. */
export function Shot({ project, index = 0, className = '' }: { project: Project; index?: number; className?: string }) {
  const s = project.screenshots?.[index]
  const [bad, setBad] = useState(false)
  if (s && !bad)
    return <img src={s.src} alt={`${project.title}: ${s.caption}`} loading="lazy" onError={() => setBad(true)} className={`size-full object-cover object-top ${className}`} />
  return (
    <div className={`relative grid size-full place-items-center overflow-hidden bg-[linear-gradient(140deg,#26346f,#5c479c_60%,#c57a4c)] ${className}`}>
      <span className="font-display text-[clamp(2rem,7cqw,4rem)] font-extrabold text-white/90">{GLYPH[project.category]}</span>
      <span className="absolute bottom-3 left-4 text-[13px] text-white/75">No screenshot yet</span>
    </div>
  )
}

export const Status = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
  <p role="status" className={`flex items-start gap-2 text-[14.5px] ${ok ? 'text-ok' : 'text-[#ff9c8c]'}`}>
    {ok ? <Check size={17} className="mt-0.5 shrink-0" /> : <AlertCircle size={17} className="mt-0.5 shrink-0" />}
    <span>{children}</span>
  </p>
)
