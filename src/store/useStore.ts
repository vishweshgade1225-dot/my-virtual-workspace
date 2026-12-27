import { create } from 'zustand'

export type FocusId =
  | 'projects' | 'skills' | 'experience' | 'education' | 'certifications'
  | 'about' | 'contact' | 'resume' | 'github' | 'terminal'
export type HoverId = FocusId | 'coffee' | 'lamp' | 'robot' | 'cat' | 'duck'
export type Theme = 'night' | 'day'
export type Quality = 'low' | 'medium' | 'high'

export const FOCUS_IDS: FocusId[] = [
  'projects', 'skills', 'experience', 'education', 'certifications', 'about', 'contact', 'resume', 'github', 'terminal',
]

interface State {
  view: 'room' | 'classic'
  entered: boolean
  sceneReady: boolean
  progress: number
  progressLabel: string
  focus: FocusId | null
  /** Which certificate / book / project is selected inside the focused section. */
  item: string | null
  /** True once the camera has arrived and the section UI may appear. */
  arrived: boolean
  hovered: HoverId | null
  theme: Theme
  sound: boolean
  quality: Quality
  autoQuality: boolean
  palette: boolean
  assistant: boolean
  tutorial: boolean
  toast: { id: number; text: string; kind?: 'coffee' | 'info' } | null
  resetNonce: number

  set: (p: Partial<State>) => void
  open: (id: FocusId, item?: string | null) => void
  close: () => void
  toggleTheme: () => void
  notify: (text: string, kind?: 'coffee' | 'info') => void
}

const seen = () => {
  try {
    return localStorage.getItem('vg-tutorial') === '1'
  } catch {
    return false
  }
}

let toastId = 0

export const useStore = create<State>((set, get) => ({
  view: 'room',
  entered: false,
  sceneReady: false,
  progress: 0,
  progressLabel: 'Opening the door',
  focus: null,
  item: null,
  arrived: false,
  hovered: null,
  theme: 'night',
  sound: false,
  quality: 'high',
  autoQuality: true,
  palette: false,
  assistant: false,
  tutorial: !seen(),
  toast: null,
  resetNonce: 0,

  set: (p) => set(p),
  open: (id, item = null) => {
    const s = get()
    if (s.focus === id) return set({ item })
    set({ focus: id, item, arrived: false, hovered: null, palette: false, toast: null })
  },
  close: () => set({ focus: null, item: null, arrived: false }),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'night' ? 'day' : 'night' })),
  notify: (text, kind = 'info') => set({ toast: { id: ++toastId, text, kind } }),
}))
