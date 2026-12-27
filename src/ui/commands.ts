import { portfolio as P } from '@/data/portfolio'
import { useStore } from '@/store/useStore'
import { flipLamp, goTo, sipCoffee, toggleFullscreen } from '@/utils/actions'
import { setSound } from '@/utils/sound'
import { SECTIONS } from './sectionsMeta'

export interface Command { id: string; label: string; group: string; words: string; run: () => void }

const external = (u: string) => () => void window.open(u, '_blank', 'noopener')
export function toggleSound() {
  const { sound, set } = useStore.getState()
  setSound(!sound)
  set({ sound: !sound })
}

export const COMMANDS: Command[] = [
  ...SECTIONS.map((s) => ({ id: s.id, label: s.label, group: 'Go to', words: s.where, run: () => goTo(s.id) })),
  ...P.projects.map((p) => ({ id: `p-${p.id}`, label: p.title, group: 'Projects', words: `${p.category} ${p.tech.join(' ')}`, run: () => goTo('projects', p.id) })),
  { id: 'theme', label: 'Switch day / night', group: 'Actions', words: 'theme lamp light dark', run: flipLamp },
  { id: 'sound', label: 'Toggle sound', group: 'Actions', words: 'mute audio rain', run: toggleSound },
  { id: 'coffee', label: 'Sip the coffee', group: 'Actions', words: 'fun fact mug', run: () => { sipCoffee() } },
  { id: 'robot', label: 'Ask the robot', group: 'Actions', words: 'assistant help chat', run: () => useStore.getState().set({ assistant: true, focus: null, item: null, arrived: false }) },
  { id: 'reset', label: 'Reset camera', group: 'Actions', words: 'view home', run: () => useStore.getState().set({ focus: null, item: null, arrived: false, resetNonce: useStore.getState().resetNonce + 1 }) },
  { id: 'full', label: 'Toggle full screen', group: 'Actions', words: 'window', run: toggleFullscreen },
  { id: 'classic', label: 'View classic portfolio', group: 'Actions', words: '2d simple recruiter', run: () => useStore.getState().set({ view: 'classic', focus: null, item: null }) },
  { id: 'dl', label: 'Download résumé', group: 'Links', words: 'cv pdf resume', run: () => { const a = document.createElement('a'); a.href = P.resume.path; a.download = P.resume.fileName; a.click() } },
  { id: 'gh', label: 'GitHub profile', group: 'Links', words: 'code', run: external(P.social.github) },
  { id: 'li', label: 'LinkedIn profile', group: 'Links', words: 'connect', run: external(P.social.linkedin) },
]

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
export function searchCommands(q: string) {
  const t = fold(q).split(/\s+/).filter(Boolean)
  if (!t.length) return COMMANDS.filter((c) => c.group !== 'Projects')
  return COMMANDS.map((c) => {
    const label = fold(c.label)
    const all = `${label} ${fold(c.words)} ${fold(c.group)}`
    return { c, score: t.every((w) => all.includes(w)) ? t.reduce((a, w) => a + (label.startsWith(w) ? 4 : label.includes(w) ? 2 : 1), 0) : 0 }
  }).filter((x) => x.score).sort((a, b) => b.score - a.score).map((x) => x.c)
}
