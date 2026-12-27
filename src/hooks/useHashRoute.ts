import { useEffect } from 'react'
import { FOCUS_IDS, useStore, type FocusId } from '@/store/useStore'

/** Shareable links and a working back button: #/classic, #/projects, #/projects/labos … */
const toHash = (s: { view: string; focus: FocusId | null; item: string | null }) =>
  s.view === 'classic' ? '#/classic' : s.focus ? `#/${s.focus}${s.item ? `/${s.item}` : ''}` : '#/'

export function readHash() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/')
  if (a === 'classic') return { view: 'classic' as const, focus: null, item: null }
  const focus = FOCUS_IDS.includes(a as FocusId) ? (a as FocusId) : null
  return { view: 'room' as const, focus, item: focus && b ? decodeURIComponent(b) : null }
}

export function useHashRoute() {
  useEffect(() => {
    const unsub = useStore.subscribe((s, p) => {
      if (s.view === p.view && s.focus === p.focus && s.item === p.item) return
      const h = toHash(s)
      if (h !== (location.hash || '#/')) history.pushState(null, '', h)
    })
    const pop = () => {
      const r = readHash()
      const s = useStore.getState()
      if (r.view === s.view && r.focus === s.focus && r.item === s.item) return
      s.set({ ...r, ...(r.focus !== s.focus && { arrived: false }), palette: false, assistant: false })
    }
    window.addEventListener('popstate', pop)
    return () => { unsub(); window.removeEventListener('popstate', pop) }
  }, [])
}
