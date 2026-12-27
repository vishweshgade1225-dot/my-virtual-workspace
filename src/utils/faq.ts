import { portfolio as p, projectsForSkill } from '@/data/portfolio'
import type { FocusId } from '@/store/useStore'

export interface Answer { text: string; go?: { label: string; focus: FocusId; item?: string }[] }

const norm = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9+#.]+/g, ' ').trim()} `
const has = (q: string, ...words: string[]) => words.some((w) => q.includes(` ${w} `))
const list = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`)

export const SUGGESTIONS = ['What has Vishwesh built?', 'Which AI projects?', 'Open to work?', 'Where are the studies?', 'How do I get in touch?']

/** Answers only from src/data/portfolio.ts. If the answer isn't there, it says so. */
export function answerLocally(question: string): Answer {
  const q = norm(question)
  const first = p.name.split(' ')[0]

  const project = p.projects.find((x) => {
    const t = norm(x.title).trim()
    return q.includes(` ${t} `) || q.includes(` ${norm(x.id.replace(/-/g, ' ')).trim()} `) || t.split(' ').some((w) => w.length > 5 && !['customer', 'classification', 'review', 'quality', 'financial'].includes(w) && has(q, w))
  })
  if (project)
    return { text: `${project.title}: ${project.summary}${project.results ? ` ${project.results[0]}` : ''}`, go: [{ label: 'Open the case study', focus: 'projects', item: project.id }] }

  if (has(q, 'available', 'availability', 'hiring', 'hire', 'open', 'freelance', 'job', 'looking'))
    return { text: `${p.availability.open ? `Yes. ${p.availability.label}.` : 'Not right now.'} The quickest route is ${p.email}.`, go: [{ label: 'Get in touch', focus: 'contact' }] }
  if (has(q, 'contact', 'email', 'mail', 'reach', 'linkedin', 'message', 'talk', 'touch'))
    return { text: `Email ${p.email}, or pick up the phone on the desk to send a message from here.`, go: [{ label: 'Open the phone', focus: 'contact' }] }
  if (has(q, 'resume', 'cv', 'résumé')) return { text: 'The résumé is on the desk. You can read it here or download the PDF.', go: [{ label: 'Open résumé', focus: 'resume' }] }
  if (has(q, 'study', 'studies', 'education', 'college', 'university', 'degree', 'school', 'student'))
    return { text: p.education.map((e) => `${e.degree} at ${e.institution} (${e.period})`).join('. ') + '.', go: [{ label: 'Open the books', focus: 'education', item: p.education[0].id }] }
  if (has(q, 'experience', 'work', 'worked', 'intern', 'internship', 'internships', 'company'))
    return { text: `${list(p.experience.map((e) => `${e.role} (${e.company})`))}.`, go: [{ label: 'See the timeline', focus: 'experience' }] }
  if (has(q, 'certificate', 'certificates', 'certification', 'certifications', 'certified'))
    return { text: `${list(p.certifications.map((c) => `${c.title} from ${c.issuer}`))}.`, go: [{ label: 'See certificates', focus: 'certifications' }] }
  if (has(q, 'github', 'repo', 'repos', 'repositories', 'code')) return { text: 'The desktop PC shows the public repositories, live from GitHub.', go: [{ label: 'Open GitHub', focus: 'github' }] }

  for (const g of p.skills)
    for (const s of g.skills)
      if (q.includes(norm(s))) {
        const used = projectsForSkill(s)
        return {
          text: used.length ? `Yes, ${first} has used ${s} in ${list(used.slice(0, 3).map((x) => x.title))}${used.length > 3 ? ` and ${used.length - 3} more` : ''}.` : `${s} is on the skills list, under ${g.label}. No project here is tagged with it yet.`,
          go: used.length ? used.slice(0, 2).map((x) => ({ label: x.title, focus: 'projects' as const, item: x.id })) : [{ label: 'See skills', focus: 'skills' }],
        }
      }

  const wantsAI = has(q, 'ai', 'ml', 'machine', 'learning', 'model', 'models', 'vision', 'nlp')
  const wantsData = has(q, 'data', 'analytics', 'dashboard', 'dashboards', 'analysis')
  const wantsWeb = has(q, 'web', 'website', 'websites', 'site', 'frontend')
  if (wantsAI || wantsData || wantsWeb) {
    const cat = wantsAI ? 'AI & ML' : wantsData ? 'Data & Analytics' : 'Web'
    const hit = p.projects.filter((x) => x.category === cat)
    return { text: `${hit.length} ${cat} projects: ${list(hit.map((x) => x.title))}.`, go: hit.slice(0, 2).map((x) => ({ label: x.title, focus: 'projects', item: x.id })) }
  }
  if (has(q, 'skill', 'skills', 'stack', 'tech', 'technologies', 'tools', 'languages', 'know'))
    return { text: p.skills.map((g) => `${g.label}: ${g.skills.slice(0, 4).join(', ')}`).join('. ') + '.', go: [{ label: 'Explore skills', focus: 'skills' }] }
  if (has(q, 'build', 'builds', 'project', 'projects', 'built', 'made', 'portfolio', 'best')) {
    const f = p.projects.filter((x) => x.featured)
    return { text: `${p.projects.length} projects so far, across AI, analytics and the web. Good ones to start with: ${list(f.slice(0, 3).map((x) => x.title))}.`, go: [{ label: 'Open the laptop', focus: 'projects' }] }
  }
  if (has(q, 'goal', 'goals', 'future', 'plan', 'plans')) return { text: p.goals.join('. ') + '.', go: [{ label: 'Read more', focus: 'about' }] }
  if (has(q, 'interest', 'interests', 'hobby', 'hobbies', 'like', 'likes')) return { text: `${first} is into ${list(p.interests.map((i) => i.toLowerCase()))}.`, go: [{ label: 'Read more', focus: 'about' }] }
  if (has(q, 'who', 'about', 'vishwesh', 'him', 'them')) return { text: p.intro, go: [{ label: 'Read more', focus: 'about' }] }
  if (has(q, 'hi', 'hello', 'hey', 'namaste')) return { text: `Hello! I look after ${first}’s room. Ask me about projects, skills or studies.` }
  if (has(q, 'robot', 'you', 'your')) return { text: 'I’m the resident robot. I know this portfolio and nothing else, which keeps me honest.' }
  return { text: `I don’t have that in ${first}’s portfolio, and I’d rather not guess. The best person to ask is Vishwesh.`, go: [{ label: 'Get in touch', focus: 'contact' }] }
}

export async function answer(question: string): Promise<Answer> {
  const local = answerLocally(question)
  if (import.meta.env.VITE_ASSISTANT_REMOTE !== 'true') return local
  try {
    const r = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: question.slice(0, 400) }),
      signal: AbortSignal.timeout(22_000),
    })
    if (r.ok) return { text: ((await r.json()) as { answer: string }).answer, go: local.go }
  } catch { /* fall back to the local answer */ }
  return local
}
