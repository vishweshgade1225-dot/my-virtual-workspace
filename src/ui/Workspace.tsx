import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useStore } from '@/store/useStore'
import { useViewport } from '@/hooks/useViewport'
import { backToRoom } from '@/utils/actions'
import { Assistant, BotFace } from './Assistant'
import { Dock, Hotspots, Toast, TopBar, Tutorial } from './Chrome'
import { CommandPalette } from './CommandPalette'
import { LoadingScreen } from './LoadingScreen'

const scene = () => import('@/scene/Experience')
const Experience = lazy(scene)
const ScreenHost = lazy(() => import('./ScreenHost'))

export default function Workspace() {
  const { entered, focus, arrived, palette, assistant, tutorial, sceneReady } = useStore()
  const compact = useViewport().w < 860
  // chrome waits for the opening camera move, so the first thing you see is the room
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    const { set, progress } = useStore.getState()
    void scene().then(() => progress < 8 && set({ progress: Math.max(8, useStore.getState().progress), progressLabel: 'Opening the door' }))
  }, [])
  useEffect(() => { if (sceneReady) void import('./ScreenHost') }, [sceneReady])
  useEffect(() => {
    if (!entered) return setSettled(false)
    const t = setTimeout(() => setSettled(true), matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 3000)
    return () => clearTimeout(t)
  }, [entered])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const s = useStore.getState()
      if (!s.entered) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return s.set({ palette: !s.palette }) }
      if (e.key !== 'Escape') return
      if (s.palette) s.set({ palette: false })
      else if (s.assistant) s.set({ assistant: false })
      else if (s.focus) backToRoom()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const roam = entered && settled && !focus
  return (
    <MotionConfig reducedMotion="user">
      <h1 className="sr-only">Vishwesh Gade’s workspace</h1>
      <Suspense fallback={null}><Experience /></Suspense>
      <AnimatePresence>{roam && <Hotspots key="spots" />}</AnimatePresence>
      {entered && (settled || focus) && <TopBar compact={compact} />}
      <AnimatePresence>{roam && <Dock key="dock" compact={compact} />}</AnimatePresence>
      <AnimatePresence>{roam && tutorial && !assistant && <Tutorial key="tut" />}</AnimatePresence>
      <AnimatePresence>
        {roam && !assistant && !compact && (
          <motion.button key="bot" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} whileHover={{ y: -4 }} onClick={() => useStore.getState().set({ assistant: true, tutorial: false })} className="glass fixed right-7 bottom-[calc(1rem+var(--badge))] z-30 flex h-[58px] items-center gap-2.5 rounded-[20px] pr-4 pl-3 text-[15px] font-semibold">
            <BotFace size={32} /> Ask the robot
          </motion.button>
        )}
      </AnimatePresence>
      <Suspense fallback={null}>
        <AnimatePresence>{focus && arrived && <ScreenHost key={focus} id={focus} />}</AnimatePresence>
      </Suspense>
      <AnimatePresence>{assistant && !focus && <Assistant key="ai" />}</AnimatePresence>
      <Toast />
      <AnimatePresence>{palette && <CommandPalette key="pal" />}</AnimatePresence>
      <AnimatePresence>{!entered && <LoadingScreen key="load" />}</AnimatePresence>
    </MotionConfig>
  )
}
