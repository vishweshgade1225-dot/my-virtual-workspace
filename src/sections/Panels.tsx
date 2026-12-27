import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { portfolio as P, projectById } from '@/data/portfolio'
import { drawCertificateImage, portraitImage } from '@/utils/placeholders'
import { useStore } from '@/store/useStore'
import { useGithub } from '@/hooks/useGithub'
import { languageBreakdown, timeAgo } from '@/utils/github'
import { ExtLink, NeedsInfo } from '@/ui/bits'
import { TechIcon, techColor } from '@/ui/icons'

const Title = ({ children }: { children: string }) => <h2 className="text-[30px] leading-[1.08] font-bold tracking-tight">{children}</h2>

export function AboutSection() {
  const img = useMemo(() => P.profileImage || portraitImage(), [])
  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-center gap-5">
        <img src={img} alt={P.profileImage ? P.name : `Illustrated placeholder for ${P.name}`} className="h-32 w-25 shrink-0 rounded-xl border border-line object-cover object-top" />
        <div>
          <Title>{P.name}</Title>
          <p className="mt-1.5 text-[17px] text-violet">{P.title}</p>
          {!P.profileImage && <p className="mt-3"><NeedsInfo>Photo to be added</NeedsInfo></p>}
        </div>
      </div>
      <div className="mt-7 grid gap-4 text-[16.5px] leading-relaxed text-soft">{P.about.map((t, i) => <p key={t} className={i === 0 ? 'text-[19px] leading-snug text-paper' : ''}>{t}</p>)}</div>
      <h3 className="mt-8 text-[20px] font-bold">The journey so far</h3>
      <ol className="mt-3 grid gap-3">{P.journey.map((j) => <li key={j.when} className="grid grid-cols-[58px_1fr] gap-3 text-[15.5px] leading-relaxed"><span className="font-semibold text-amber">{j.when}</span><span className="text-soft">{j.what}</span></li>)}</ol>
      <h3 className="mt-8 text-[20px] font-bold">Where I’m heading</h3>
      <ul className="mt-3 grid gap-2.5 text-[15.5px] leading-relaxed text-soft">{P.goals.map((g) => <li key={g} className="border-l-2 border-amber/60 pl-3.5">{g}</li>)}</ul>
      <h3 className="mt-8 text-[20px] font-bold">Into</h3>
      <div className="mt-3 flex flex-wrap gap-2">{P.interests.map((i) => <span key={i} className="chip !text-[14.5px]">{i}</span>)}</div>
    </div>
  )
}

export function EducationSection() {
  const item = useStore((s) => s.item)
  const open = useStore((s) => s.open)
  const e = P.education.find((x) => x.id === item) ?? P.education[0]
  return (
    <div className="p-6 sm:p-8">
      <div role="group" aria-label="Choose a book" className="mb-7 flex flex-wrap gap-2">
        {P.education.map((x) => (
          <button key={x.id} onClick={() => open('education', x.id)} aria-pressed={x.id === e.id} className={`rounded-lg border-l-[6px] px-3.5 py-2 text-left text-[14.5px] font-semibold transition-colors ${x.id === e.id ? 'bg-raised text-paper' : 'bg-raised/40 text-faint hover:text-paper'}`} style={{ borderColor: x.bookColor }}>{x.institution}</button>
        ))}
      </div>
      <Title>{e.institution}</Title>
      <p className="mt-3 text-[18px] leading-snug text-violet">{e.degree}</p>
      <p className="mt-2 text-[16px] text-soft">{e.period}{e.detail && <>. {e.detail}</>}</p>
      {([['Coursework', e.coursework], ['CS fundamentals', e.fundamentals]] as const).map(([title, list]) => !!list?.length && (
        <div key={title}>
          <h3 className="mt-8 text-[20px] font-bold">{title}</h3>
          <div className="mt-3 flex flex-wrap gap-2">{list.map((c) => <span key={c} className="chip !text-[14.5px]">{c}</span>)}</div>
        </div>
      ))}
      {e.relatedProjects && (
        <>
          <h3 className="mt-8 text-[20px] font-bold">Related projects</h3>
          <ul className="mt-3 grid gap-2.5">
            {e.relatedProjects.map(projectById).map((p) => p && (
              <li key={p.id}><button onClick={() => open('projects', p.id)} className="group flex w-full items-center justify-between gap-4 rounded-xl border border-line bg-navy/70 p-4 text-left transition-colors hover:border-electric/60">
                <span><span className="block font-semibold">{p.title}</span><span className="text-[14.5px] text-soft">{p.tagline}</span></span><ArrowRight size={18} className="shrink-0 text-faint transition-transform group-hover:translate-x-1 group-hover:text-amber" />
              </button></li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export function CertificatesSection() {
  const item = useStore((s) => s.item)
  const open = useStore((s) => s.open)
  const i = Math.max(0, P.certifications.findIndex((c) => c.id === item))
  const c = P.certifications[i]
  const src = useMemo(() => c.image || drawCertificateImage(c, i), [c, i])
  const step = (d: number) => open('certifications', P.certifications[(i + d + P.certifications.length) % P.certifications.length].id)
  return (
    <div className="p-6 sm:p-8">
      <img key={c.id} src={src} alt={`Certificate: ${c.title}, ${c.issuer}`} className="w-full rounded-lg shadow-2xl shadow-black/50" />
      {!c.image && <p className="mt-3"><NeedsInfo>Illustration only, certificate scan to be added</NeedsInfo></p>}
      <div className="mt-6"><Title>{c.title}</Title></div>
      <p className="mt-2 text-[18px] text-violet">{c.issuer}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2.5 text-[15.5px] text-soft">{c.date || (!c.image && <NeedsInfo>Date to be added</NeedsInfo>)}{c.credentialId && <span>Certificate ID {c.credentialId}</span>}</div>
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        {c.credentialUrl ? <ExtLink href={c.credentialUrl} main><BadgeCheck size={17} /> Verify credential</ExtLink> : !c.credentialId && <NeedsInfo>Verification link to be added</NeedsInfo>}
        {c.image && <ExtLink href={c.image}>View full size</ExtLink>}
      </div>
      {P.certifications.length > 1 && (
        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
          <button onClick={() => step(-1)} className="btn btn-ghost"><ChevronLeft size={17} /> Previous</button>
          <span className="text-[14.5px] text-faint tabular-nums">{i + 1} of {P.certifications.length}</span>
          <button onClick={() => step(1)} className="btn btn-ghost">Next <ChevronRight size={17} /></button>
        </div>
      )}
    </div>
  )
}

const LANG: Record<string, string> = { 'Jupyter Notebook': 'Jupyter', HTML: 'HTML', Python: 'Python', JavaScript: 'JavaScript', CSS: 'CSS' }

export function GithubSection() {
  const { data, loading, reload } = useGithub()
  const [all, setAll] = useState(false)
  useEffect(() => setAll(false), [data])
  if (!data)
    return (
      <div className="p-6 sm:p-8" aria-busy="true">
        <Title>GitHub</Title>
        <p className="mt-2 text-soft">Fetching public repositories…</p>
        <div className="mt-6 grid gap-3">{[0, 1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-raised" />)}</div>
      </div>
    )
  const langs = languageBreakdown(data.repos)
  const total = langs.reduce((a, [, n]) => a + n, 0)
  const stale = data.reason
  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div><Title>GitHub</Title><p className="mt-1.5 text-[16px] text-violet">@{P.githubUsername}</p></div>
        <button onClick={reload} disabled={loading} aria-label="Refresh GitHub data" className="btn btn-ghost !px-3"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
      </div>
      {stale && (
        <p role="status" className="mt-4 rounded-lg border border-amber/40 bg-amber/10 p-3 text-[14.5px] leading-relaxed text-amber">
          {stale === 'rate-limit' ? `GitHub’s hourly limit was reached${data.resetAt ? `, it resets at ${new Date(data.resetAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}.` : 'GitHub couldn’t be reached.'}{' '}
          Showing {data.source === 'snapshot' ? `a saved copy from ${data.takenAt}` : 'the last data loaded here'}.
        </p>
      )}
      <p className="mt-5 text-[17px] leading-relaxed"><strong className="text-amber">{data.user.public_repos}</strong> public repositories, on GitHub since {new Date(data.user.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}.</p>
      <div className="mt-5 flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">{langs.map(([l, n]) => <span key={l} style={{ width: `${(n / total) * 100}%`, background: techColor(LANG[l] ?? l) }} />)}</div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[14px] text-soft">{langs.map(([l, n]) => <li key={l} className="flex items-center gap-1.5"><span style={{ color: techColor(LANG[l] ?? l) }}><TechIcon name={LANG[l] ?? l} size={14} /></span>{n} {l}</li>)}</ul>
      <h3 className="mt-7 text-[20px] font-bold">Recently updated</h3>
      <ul className="mt-3 grid gap-2.5">
        {data.repos.slice(0, all ? 100 : 6).map((r) => (
          <li key={r.name}><a href={r.html_url} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-line bg-navy/70 p-4 transition-colors hover:border-electric/60">
            <span className="block font-semibold break-words">{r.name}</span>
            {r.description && <span className="mt-1 line-clamp-2 text-[14.5px] leading-relaxed text-soft">{r.description}</span>}
            <span className="mt-2 flex flex-wrap gap-x-4 text-[13.5px] text-faint"><span>{r.language ?? 'Mixed'}</span><span>Updated {timeAgo(r.pushed_at)}</span>{r.stargazers_count > 0 && <span>{r.stargazers_count} stars</span>}{r.forks_count > 0 && <span>{r.forks_count} forks</span>}</span>
          </a></li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-2.5">
        {!all && data.repos.length > 6 && <button onClick={() => setAll(true)} className="btn btn-ghost">Show all {data.repos.length}</button>}
        <ExtLink href={P.social.github} github>Open profile</ExtLink>
      </div>
    </div>
  )
}
