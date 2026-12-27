import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { useStore, type FocusId } from '@/store/useStore'
import { useViewport } from '@/hooks/useViewport'
import { isCompact, panelWidth, SHEET_TOP, shotFor } from '@/scene/camera/shots'
import { AboutSection, CertificatesSection, EducationSection, GithubSection } from '@/sections/Panels'
import { ContactSection } from '@/sections/Contact'
import { ExperienceSection } from '@/sections/Experience'
import { ProjectsSection } from '@/sections/Projects'
import { ResumeActions, ResumeSection } from '@/sections/Resume'
import { SkillsSection } from '@/sections/Skills'
import { TerminalSection } from '@/sections/Terminal'
import { sectionLabel } from './sectionsMeta'

const scrolls = (n: ReactNode) => <div className="h-full scroll-soft">{n}</div>
const body = (id: FocusId, framed: boolean): ReactNode => {
  switch (id) {
    case 'projects': return <ProjectsSection />
    case 'skills': return <SkillsSection />
    case 'experience': return <ExperienceSection />
    case 'contact': return <ContactSection framed={framed} />
    case 'resume': return <ResumeSection framed={framed} />
    case 'terminal': return <TerminalSection />
    case 'education': return scrolls(<EducationSection />)
    case 'certifications': return scrolls(<CertificatesSection />)
    case 'about': return scrolls(<AboutSection />)
    case 'github': return scrolls(<GithubSection />)
  }
}
/** Corner radius of each physical screen, as a share of its width. */
const RADIUS: Partial<Record<FocusId, number>> = { contact: 0.11, projects: 0.006, skills: 0.005, experience: 0.005 }

/**
 * Real HTML, placed exactly over the object the camera is looking at (screens, phone, paper),
 * beside it (glass panel), or below it on small viewports (sheet).
 */
export default function ScreenHost({ id }: { id: FocusId }) {
  const { w, h } = useViewport()
  const item = useStore((s) => s.item)
  const ref = useRef<HTMLDivElement>(null)
  const compact = isCompact(w)
  const shot = useMemo(() => shotFor(id, item, w, h), [id, item, w, h])
  const onObject = shot.kind === 'screen' && !compact

  useEffect(() => {
    const el = ref.current
    const target = (!compact && el?.querySelector<HTMLElement>('[data-autofocus]')) || el
    target?.focus({ preventScroll: true })
  }, [compact])

  const { rect } = shot
  const style = compact
    ? { left: 0, right: 0, top: h * SHEET_TOP, bottom: 0 }
    : onObject
      ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: id === 'contact' ? 0 : rect.w * (RADIUS[id] ?? 0) }
      : { right: 28, top: 80, bottom: 'calc(28px + var(--badge))', width: panelWidth(w) }
  const from = compact ? { y: '100%' } : onObject ? { opacity: 0 } : { opacity: 0, x: 44 }

  return (
    <>
      <motion.div
        ref={ref} tabIndex={-1} role="dialog" aria-label={sectionLabel(id)}
        initial={from} animate={{ opacity: 1, x: 0, y: 0 }} exit={{ ...from, transition: { duration: 0.22 } }}
        transition={onObject ? { duration: 0.35 } : { type: 'spring', stiffness: 300, damping: 34 }}
        style={style}
        className={`fixed z-20 overflow-hidden outline-none ${compact ? 'glass rounded-t-[24px] pb-[var(--badge)] !border-x-0 !border-b-0 !bg-[#0e1224]/95' : onObject ? '' : 'glass rounded-[22px]'}`}
      >
        {onObject && id === 'contact' ? <div className="h-full bg-[#050609]"><div className="h-full overflow-hidden" style={{ borderRadius: rect.w * RADIUS.contact! }}>{body(id, true)}</div></div> : body(id, onObject)}
      </motion.div>
      {id === 'resume' && onObject && (
        <motion.div initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 }} style={{ left: rect.x + rect.w + 20, bottom: h - rect.y - rect.h }} className="glass fixed z-20 flex max-w-[230px] flex-col items-stretch gap-2.5 rounded-2xl p-3.5"><ResumeActions /></motion.div>
      )}
    </>
  )
}
