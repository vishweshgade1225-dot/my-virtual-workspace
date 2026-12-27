import { useEffect, useMemo, useState } from 'react'
import { BatteryFull, Check, Copy, Mail, Wifi } from 'lucide-react'
import { portfolio as P } from '@/data/portfolio'
import { portraitImage } from '@/utils/placeholders'
import { mailto } from '@/utils/contact'
import { ContactForm } from '@/ui/ContactForm'
import { GithubIcon, LinkedinIcon } from '@/ui/icons'

/** The screen of the 3D phone. On small screens the same UI fills the sheet. */
export function ContactSection({ framed }: { framed: boolean }) {
  const [now, setNow] = useState(() => new Date())
  const [copied, setCopied] = useState(false)
  const img = useMemo(() => P.profileImage || portraitImage(), [])
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 10_000); return () => clearInterval(t) }, [])
  const copy = async () => {
    try { await navigator.clipboard.writeText(P.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { location.href = mailto() }
  }
  const act = 'flex flex-1 flex-col items-center gap-1.5 rounded-2xl bg-white/[0.09] py-3 text-[13.5px] font-semibold transition-colors hover:bg-white/[0.16]'
  return (
    <div className="flex h-full flex-col bg-[linear-gradient(170deg,#22306f_0%,#1a1c42_34%,#0e1122_70%)]">
      {framed && (
        <div className="flex shrink-0 items-center justify-between px-7 pt-3.5 pb-1 text-[14px] font-semibold" aria-hidden="true">
          <span className="tabular-nums">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span className="flex items-center gap-1.5"><Wifi size={15} /><BatteryFull size={18} /></span>
        </div>
      )}
      <div className="min-h-0 flex-1 scroll-soft px-5 pt-5 pb-7 [scrollbar-width:none]">
        <div className="text-center">
          <img src={img} alt="" className="mx-auto size-20 rounded-full object-cover object-[50%_12%] ring-2 ring-white/25" />
          <h2 className="mt-3 text-[24px] leading-tight font-bold">{P.name}</h2>
          <p className="mt-1 text-[14.5px] text-soft">{P.availability.open ? P.availability.label : P.title}</p>
        </div>
        <div className="mt-5 flex gap-2.5">
          <a href={mailto()} className={act}><Mail size={20} /> Email</a>
          <a href={P.social.linkedin} target="_blank" rel="noopener noreferrer" className={act}><LinkedinIcon size={20} /> LinkedIn</a>
          <a href={P.social.github} target="_blank" rel="noopener noreferrer" className={act}><GithubIcon size={20} /> GitHub</a>
        </div>
        <button onClick={copy} className="mt-2.5 flex w-full items-center justify-between gap-2 rounded-2xl bg-white/[0.09] px-4 py-3 text-left text-[14.5px] transition-colors hover:bg-white/[0.16]">
          <span className="truncate">{P.email}</span>
          <span className={`flex shrink-0 items-center gap-1 font-semibold ${copied ? 'text-ok' : 'text-amber'}`} aria-live="polite">{copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy</>}</span>
        </button>
        <h3 className="mt-7 mb-3 text-[19px] font-bold">Send a message</h3>
        <ContactForm />
      </div>
      {framed && <div className="mx-auto mb-2 h-1 w-28 shrink-0 rounded-full bg-white/50" aria-hidden="true" />}
    </div>
  )
}
