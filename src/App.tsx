import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { useStore } from '@/store/useStore'
import { deviceInfo } from '@/utils/device'
import { readHash, useHashRoute } from '@/hooks/useHashRoute'

const Workspace = lazy(() => import('@/ui/Workspace'))
const Classic = lazy(() => import('@/classic/Classic'))

const start = readHash()
useStore.getState().set(start.view === 'room' && !deviceInfo().webgl ? { view: 'classic', focus: null, item: null } : start)

/** If the 3D side ever fails, visitors still get the whole portfolio. */
class Safe extends Component<{ children: ReactNode; onFail: () => void }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError = () => ({ bad: true })
  componentDidCatch(e: unknown) { console.error(e); this.props.onFail() }
  render() { return this.state.bad ? null : this.props.children }
}

export default function App() {
  const view = useStore((s) => s.view)
  const set = useStore((s) => s.set)
  useHashRoute()
  useEffect(() => {
    document.body.classList.toggle('classic', view === 'classic')
    window.scrollTo(0, 0)
    // leaving the room unmounts the canvas, so the next visit starts at the door again
    if (view === 'classic') set({ entered: false, sceneReady: false, progress: 0, palette: false, assistant: false, toast: null, arrived: false })
  }, [view, set])
  return (
    <Suspense fallback={null}>
      {view === 'classic' ? <Classic /> : <Safe onFail={() => set({ view: 'classic', focus: null, item: null })}><Workspace /></Safe>}
    </Suspense>
  )
}
