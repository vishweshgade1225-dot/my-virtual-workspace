import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { portfolio as P } from '@/data/portfolio'
import { FOCUS_IDS, useStore, type FocusId } from '@/store/useStore'
import { keyBus } from '@/scene/animation/world'
import { backToRoom, flipLamp, goTo, sipCoffee } from '@/utils/actions'
import { blip } from '@/utils/sound'
import { prefersReducedMotion } from '@/utils/device'

const A = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-electric underline underline-offset-3">{children}</a>
const Hi = ({ children }: { children: ReactNode }) => <span className="text-amber">{children}</span>
const Rows = ({ rows }: { rows: [ReactNode, ReactNode][] }) => <div className="grid grid-cols-[max-content_1fr] gap-x-5 gap-y-0.5">{rows.map(([a, b], i) => <div key={i} className="contents"><span className="text-amber">{a}</span><span className="text-soft">{b}</span></div>)}</div>

const FILES: Record<string, string> = {
  'about.txt': P.about.join('\n\n'),
  'goals.txt': P.goals.map((g) => `- ${g}`).join('\n'),
  'secret.txt': 'You read the file called secret.txt. You’d make a good debugger.\nTry: semaphore, sudo hire-me, matrix',
}
const HELP: [string, string][] = [
  ['about', 'who is this'], ['skills', 'what’s in the toolbox'], ['projects', 'everything built so far'], ['open <name>', 'jump to one project'], ['experience', 'internships and freelance'], ['education', 'where and what'],
  ['resume', 'pick up the résumé'], ['contact', 'say hello'], ['github', 'live repositories'], ['ls, cat', 'look around'], ['theme', 'flip the lamp'], ['clear', 'wipe the screen'], ['exit', 'back to the room'],
]
export const COMMAND_NAMES = ['help', 'about', 'skills', 'projects', 'open', 'experience', 'education', 'certificates', 'resume', 'contact', 'github', 'clear', 'exit', 'ls', 'cat', 'theme', 'whoami', 'date', 'coffee', 'history', 'sudo', 'matrix', 'semaphore', 'duck', 'classic']

function Rain({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const g = c.getContext('2d')!
    c.width = c.clientWidth
    c.height = c.clientHeight
    const cols = Array.from({ length: Math.ceil(c.width / 16) }, () => -Math.random() * 40)
    const letters = [...P.skills.flatMap((s) => s.skills).join('').replace(/\s/g, '')]
    const iv = setInterval(() => {
      g.fillStyle = 'rgba(9,11,20,.16)'
      g.fillRect(0, 0, c.width, c.height)
      g.font = '15px "JetBrains Mono Variable", monospace'
      cols.forEach((y, i) => { g.fillStyle = i % 5 ? '#6fe0b0' : '#ffb566'; g.fillText(letters[(Math.random() * letters.length) | 0], i * 16, y * 17); cols[i] = y * 17 > c.height && Math.random() > 0.96 ? 0 : y + 1 })
    }, 45)
    const t = setTimeout(onDone, 5000)
    return () => { clearInterval(iv); clearTimeout(t) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden="true" />
}

const intro = <><Hi>{P.initials.toLowerCase()}-os</Hi>, running on chai. Type <Hi>help</Hi> to see what this keyboard can do.</>

export function TerminalSection() {
  const [log, setLog] = useState<{ cmd?: string; out?: ReactNode }[]>([{ out: intro }])
  const [v, setV] = useState('')
  const [rain, setRain] = useState(false)
  const past = useRef<string[]>([])
  const at = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [log])

  const jump = (id: FocusId, say: string, item?: string) => { setTimeout(() => useStore.getState().focus === 'terminal' && goTo(id, item), 650); return say }

  function exec(raw: string): ReactNode {
    const [cmd, ...rest] = raw.trim().split(/\s+/)
    const arg = rest.join(' ').toLowerCase()
    switch (cmd.toLowerCase()) {
      case 'help': return <><Rows rows={HELP} /><p className="mt-2 text-faint">There are a few commands I’m not telling you about.</p></>
      case 'about': return <><p>{P.intro}</p><p className="mt-2 text-soft">{P.about[2]}</p></>
      case 'whoami': return 'A curious visitor with excellent taste in keyboards.'
      case 'skills': return <Rows rows={P.skills.map((g) => [g.label, g.skills.join(', ')])} />
      case 'projects': return <><Rows rows={P.projects.map((p) => [p.id, p.title])} /><p className="mt-2 text-faint">open {P.projects[0].id}</p></>
      case 'open': case 'cd': {
        if (!arg) return 'Open what? Try: projects'
        if (FOCUS_IDS.includes(arg as FocusId) && arg !== 'terminal') return jump(arg as FocusId, `Opening ${arg}…`)
        const p = P.projects.find((x) => x.id === arg) ?? P.projects.find((x) => `${x.id} ${x.title.toLowerCase()}`.includes(arg))
        return p ? jump('projects', `Opening ${p.title}…`, p.id) : `No project called “${arg}”.`
      }
      case 'experience': return <Rows rows={P.experience.map((e) => [e.company, `${e.role}${e.period ? `, ${e.period}` : ''}`])} />
      case 'education': return <Rows rows={P.education.map((e) => [e.period, `${e.degree}, ${e.institution}`])} />
      case 'certificates': case 'certifications': return <Rows rows={P.certifications.map((c) => [c.issuer, c.title])} />
      case 'resume': case 'cv': return jump('resume', 'Picking it up off the desk…')
      case 'contact': return <><p><A href={`mailto:${P.email}`}>{P.email}</A></p><p><A href={P.social.linkedin}>LinkedIn</A></p><p className="mt-1 text-faint">or: open contact</p></>
      case 'github': return <><A href={P.social.github}>{P.social.github.replace('https://', '')}</A><p className="mt-1 text-faint">or: open github</p></>
      case 'ls': return <span className="text-amber">{Object.keys(FILES).filter((f) => arg.includes('-a') || f !== 'secret.txt').join('   ')}{'   projects/'}</span>
      case 'cat': return arg ? (FILES[arg] ? <span className="whitespace-pre-wrap">{FILES[arg]}</span> : `cat: ${arg}: no such file`) : 'The cat is on the bed, asleep.'
      case 'theme': case 'lamp': flipLamp(); return 'Click.'
      case 'date': return new Date().toString()
      case 'coffee': case 'chai': return sipCoffee(true)
      case 'history': return past.current.map((h, i) => <p key={i}>{i + 1}  {h}</p>)
      case 'duck': return 'Quack. Have you tried explaining the bug out loud?'
      case 'matrix': if (prefersReducedMotion()) return 'Follow the white rabbit. (Animation skipped, you asked for less motion.)'; setRain(true); return 'Every letter comes from the skills list.'
      case 'semaphore': return <span className="whitespace-pre-wrap">{'student_1  wait(lab)    acquired\nstudent_2  wait(lab)    blocked\nstudent_1  signal(lab)  released\nstudent_2               acquired'}{'\n\n'}<span className="text-faint">Nobody double-booked anything. See: open labos</span></span>
      case 'sudo': return arg.includes('hire') ? jump('contact', 'Permission granted. Handing you the phone…') : 'Nice try. The only thing sudo can do here is: sudo hire-me'
      case 'rm': return 'The room is load-bearing. Request denied.'
      case 'vim': case 'vi': case 'nano': return 'You’d never get out.'
      case 'classic': setTimeout(() => useStore.getState().set({ view: 'classic', focus: null, item: null }), 400); return 'Flattening to two dimensions…'
      case 'exit': case 'quit': setTimeout(backToRoom, 250); return 'See you around.'
      default: return <>Command not found: {cmd}. Try <Hi>help</Hi>.</>
    }
  }

  const submit = () => {
    const cmd = v.trim()
    setV('')
    if (!cmd) return setLog((l) => [...l, { cmd: '' }])
    past.current.push(cmd)
    at.current = past.current.length
    if (cmd.toLowerCase() === 'clear') return setLog([])
    const out = exec(cmd)
    setLog((l) => [...l, { cmd, out }].slice(-80))
  }

  const key = (e: KeyboardEvent) => {
    keyBus.emit(e.key)
    if (!e.repeat) blip('key')
    if (e.key === 'Enter') submit()
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      at.current = Math.min(past.current.length, Math.max(0, at.current + (e.key === 'ArrowUp' ? -1 : 1)))
      setV(past.current[at.current] ?? '')
    } else if (e.key === 'Tab' && v && !e.shiftKey) {
      const [c, a] = v.split(' ')
      const pool = a === undefined ? COMMAND_NAMES : c === 'cat' ? Object.keys(FILES) : P.projects.map((p) => p.id)
      const hit = pool.find((x) => x.startsWith((a ?? c).toLowerCase()))
      if (hit) { e.preventDefault(); setV(a === undefined ? hit : `${c} ${hit}`) }
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); setLog([]) }
  }

  const prompt = <span className="shrink-0 text-ok">you@{P.initials.toLowerCase()}-room <span className="text-violet">~</span></span>
  return (
    <div onClick={() => !getSelection()?.toString() && input.current?.focus()} className="relative flex h-full flex-col bg-[#090b14] font-mono text-[14.5px] leading-[1.7]">
      <div className="min-h-0 flex-1 scroll-soft p-5" role="log" aria-label="Terminal output">
        {log.map((l, i) => (
          <div key={i} className="mb-3">
            {l.cmd !== undefined && <p className="flex gap-2.5">{prompt}<span className="break-all">{l.cmd}</span></p>}
            {l.out && <div className="break-words">{l.out}</div>}
          </div>
        ))}
        <label className="flex gap-2.5">
          {prompt}
          <input ref={input} data-autofocus value={v} onChange={(e) => setV(e.target.value)} onKeyDown={key} aria-label="Terminal command" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent text-paper caret-amber outline-none max-md:text-[16px]" />
        </label>
        <div ref={end} className="h-1" />
      </div>
      {rain && <Rain onDone={() => { setRain(false); input.current?.focus() }} />}
    </div>
  )
}
