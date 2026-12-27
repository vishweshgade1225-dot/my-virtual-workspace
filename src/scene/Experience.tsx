import { Suspense, use, useEffect, useState } from 'react'
import { advance, Canvas, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { DefaultLoadingManager } from 'three'
import { useStore, type Quality } from '@/store/useStore'
import { initialQuality, prefersReducedMotion } from '@/utils/device'
import { setDay, world } from './animation/world'
import { CameraRig } from './camera/CameraRig'
import { HotspotProjector } from './camera/HotspotProjector'
import { Effects } from './effects/Effects'
import { Lighting } from './lighting/Lighting'
import { materialsReady } from './materials/materials'
import { preloadLaptopShots } from './objects/screens'
import { Room } from './Room'

/* Real progress: files that have actually arrived, then shaders that have actually compiled. */
DefaultLoadingManager.onProgress = (url, loaded, total) => {
  const s = useStore.getState()
  if (s.sceneReady) return
  const p = 8 + (loaded / Math.max(total, 22)) * 74
  const label = /models/.test(url) ? 'Watering the plants' : /textures/.test(url) ? 'Laying the floor' : 'Unpacking'
  s.set({ progress: Math.max(s.progress, Math.min(82, p)), progressLabel: label })
}
preloadLaptopShots()
if (import.meta.env.DEV) Object.assign(window, { __store: useStore, __world: world, __advance: advance })

/** Canvas-drawn labels need the real fonts, not a fallback. */
const fontsReady = Promise.all(
  ['700 20px "Bricolage Grotesque Variable"', '600 20px "Hanken Grotesk Variable"', '500 20px "JetBrains Mono Variable"'].map((f) => document.fonts.load(f)),
).catch(() => null)

const LOWER: Record<Quality, Quality> = { high: 'medium', medium: 'low', low: 'low' }
/** Slower than this per frame at full resolution, and a lighter tier is chosen before anyone sees the room. */
const TOO_SLOW_MS = 48

const nextFrame = () => new Promise((r) => requestAnimationFrame(r))

function Warmup({ setCompiled }: { setCompiled: (v: boolean) => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { __gl: gl, __scene: scene, __camera: camera })
    let alive = true
    const { set } = useStore.getState()
    const ctx = gl.getContext()
    const pixel = new Uint8Array(4)

    /** Average GPU-complete frame time while looking at the whole room. Also uploads every texture. */
    async function survey() {
      world.survey = true
      for (let i = 0; i < 4; i++) await nextFrame()
      const times: number[] = []
      for (let i = 0; i < 6 && alive; i++) {
        const t = performance.now()
        advance(t)
        gl.setRenderTarget(null)
        ctx.readPixels(0, 0, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, pixel) // waits for the GPU
        times.push(performance.now() - t)
        await nextFrame()
      }
      world.survey = false
      return times.sort((a, b) => a - b)[2]
    }

    void (async () => {
      set({ progress: 86, progressLabel: 'Switching on the lights' })
      for (let pass = 0; alive && pass < 3; pass++) {
        await gl.compileAsync(scene, camera).catch(() => null)
        if (!alive) return
        setCompiled(true)
        set({ progress: 93 + pass * 2, progressLabel: 'Pouring the coffee' })
        const ms = await survey()
        const s = useStore.getState()
        if (import.meta.env.DEV) console.info(`${s.quality}: ${ms?.toFixed(1)} ms per frame, ${gl.info.programs?.length} programs`)
        if (!(ms > TOO_SLOW_MS) || !s.autoQuality || s.quality === 'low') break
        if (s.quality === 'high') setCompiled(false) // different lights, so build those shaders in the background too
        s.set({ quality: LOWER[s.quality] })
        await new Promise((r) => setTimeout(r, 60))
      }
      if (alive) set({ progress: 100, progressLabel: 'Ready', sceneReady: true })
    })()
    return () => { alive = false; world.survey = false }
  }, [gl, scene, camera, setCompiled])
  return null
}

function Scene({ setCompiled }: { setCompiled: (v: boolean) => void }) {
  use(materialsReady)
  use(fontsReady)
  return (
    <>
      <Lighting />
      <Room />
      <Effects />
      <Warmup setCompiled={setCompiled} />
    </>
  )
}

function SlowTick() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const t = setInterval(() => invalidate(), 90)
    return () => clearInterval(t)
  }, [invalidate])
  return null
}

function ThemeSync() {
  const theme = useStore((s) => s.theme)
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setDay(theme === 'day', !mounted)
    setMounted(true)
  }, [theme]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}

const DPR: Record<Quality, [number, number]> = { low: [0.75, 1], medium: [1, 1.12], high: [1, 1.75] }

export default function Experience() {
  const quality = useStore((s) => s.quality)
  const entered = useStore((s) => s.entered)
  // These three fill the window, so the room behind them only needs an occasional frame.
  const covered = useStore((s) => s.arrived && (s.focus === 'projects' || s.focus === 'skills' || s.focus === 'experience') && window.innerWidth >= 860)
  const [scale, setScale] = useState(1)
  const [ready, setReady] = useState(false)
  const [compiled, setCompiled] = useState(false)

  useEffect(() => {
    world.reduced = prefersReducedMotion()
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => { world.reduced = mq.matches }
    mq.addEventListener('change', on)
    useStore.getState().set({ quality: initialQuality(), autoQuality: !/[?&]quality=/.test(location.search) })
    setReady(true)
    return () => mq.removeEventListener('change', on)
  }, [])
  if (!ready) return null

  const [lo, hi] = DPR[quality]
  const dpr = Math.max(lo * 0.8, Math.min(window.devicePixelRatio, hi) * scale)
  // Mid-visit: give up resolution first, then post effects. Medium and low share every material shader,
  // so the switch is invisible. (High doesn't, so it only ever loses resolution here.)
  const STEPS = [1, 0.88, 0.8]
  const decline = ({ fps }: { fps: number }) => {
    const s = useStore.getState()
    if (!s.autoQuality) return
    const i = STEPS.indexOf(scale)
    if (i < STEPS.length - 1) setScale(STEPS[i + 1])
    else if (fps < 40 && s.quality === 'medium') { s.set({ quality: 'low' }); setScale(1) }
  }

  return (
    <Canvas
      className="!fixed inset-0"
      // Nothing is drawn until the shaders are built in the background; drawing earlier would freeze the page.
      frameloop={!compiled ? 'never' : covered ? 'demand' : 'always'}
      shadows="percentage"
      dpr={dpr}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 42, near: 0.05, far: 60, position: [-0.22, 1.165, -1.36] }}
      style={{ touchAction: 'none' }}
      aria-hidden="true"
      onCreated={({ gl }) => { gl.debug.checkShaderErrors = import.meta.env.DEV }}
      onPointerMissed={(e) => { if (e.type === 'click' && useStore.getState().focus) useStore.getState().close() }}
    >
      {covered && <SlowTick />}
      <CameraRig />
      <HotspotProjector />
      <ThemeSync />
      {entered && !covered && <PerformanceMonitor bounds={() => [50, 58]} flipflops={4} onDecline={decline} onIncline={() => scale < 1 && setScale(1)} />}
      <Suspense fallback={null}>
        <Scene setCompiled={setCompiled} />
      </Suspense>
    </Canvas>
  )
}
