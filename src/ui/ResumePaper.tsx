import { portfolio as P } from '@/data/portfolio'

const H = ({ children }: { children: string }) => <h3 className="mt-6 mb-2.5 border-b border-[#ddd5c7] pb-1 text-[16px] font-bold text-[#a4561a]">{children}</h3>

/** The résumé as real, selectable HTML. Used wherever a browser can't show PDFs inline. */
export const ResumePaper = () => (
  <div className="bg-[#fbf8f2] p-[clamp(20px,6cqw,44px)] text-[15px] leading-relaxed text-[#232a42]">
    <h2 className="text-[32px] leading-none font-extrabold tracking-tight">{P.name}</h2>
    <p className="mt-2 font-semibold text-[#3f51a5]">{P.title}</p>
    <p className="mt-1 text-[14px] break-words text-[#5c6580]">{P.email}<br />github.com/{P.githubUsername}</p>
    <p className="mt-4">{P.intro}</p>
    <H>Education</H>
    {P.education.map((e) => <p key={e.id} className="mb-2"><strong>{e.institution}</strong>, {e.period}<br />{e.degree}{e.detail && `. ${e.detail}`}</p>)}
    <H>Experience</H>
    {P.experience.map((e) => <p key={e.id} className="mb-2.5"><strong>{e.role}, {e.company}</strong>{e.period && ` (${e.period})`}<br />{e.summary}</p>)}
    <H>Projects</H>
    {P.projects.filter((p) => p.featured).map((p) => <p key={p.id} className="mb-2.5"><strong>{p.title}</strong><br />{p.summary}</p>)}
    <H>Skills</H>
    {P.skills.map((g) => <p key={g.id}><strong>{g.label}:</strong> {g.skills.join(', ')}</p>)}
    <H>Certificates</H>
    {P.certifications.map((c) => <p key={c.id}>{c.title}, {c.issuer}</p>)}
  </div>
)
