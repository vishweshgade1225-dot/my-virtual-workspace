import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { useStore } from '@/store/useStore'
import { world } from '../animation/world'
import { shotFor, type Pose } from './shots'

const LIMITS = { theta: [0.08, 1.12], phi: [0.86, 1.4], zoom: [0.52, 1.18] } as const
const HOME = { theta: 0.56, phi: 1.13, zoom: 1 }
const clamp = MathUtils.clamp

/** How far back the camera must sit for the whole room to fit this viewport. */
function framing(aspect: number) {
  const fov = aspect < 0.8 ? 40 : 30
  const tanV = Math.tan(MathUtils.degToRad(fov / 2))
  const byHeight = 2.12 / tanV
  const byWidth = (aspect < 0.8 ? 2.05 : 3.0) / (tanV * aspect)
  return { fov, radius: Math.max(byHeight, byWidth), target: new Vector3(aspect < 0.8 ? 0.1 : -0.02, aspect < 0.8 ? 1.05 : 1.22, aspect < 0.8 ? -0.9 : -0.35) }
}

/**
 * One camera, one source of truth. Each frame blends a `from` pose with a live `to`
 * pose along an arc. Starting a new move captures wherever the camera is right now,
 * so moves can always be interrupted and never fight each other.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const dom = useThree((s) => s.gl.domElement)
  const size = useThree((s) => s.size)
  const focus = useStore((s) => s.focus)
  const item = useStore((s) => s.item)
  const entered = useStore((s) => s.entered)
  const resetNonce = useStore((s) => s.resetNonce)

  const orbit = useRef({ theta: HOME.theta, phi: HOME.phi, zoom: HOME.zoom, tTheta: HOME.theta, tPhi: HOME.phi, tZoom: HOME.zoom })
  const move = useRef({ t: 1 as number, lift: 0 })
  const from = useRef<Pose>({ pos: new Vector3(), target: new Vector3(), fov: 30 })
  const now = useRef<Pose>({ pos: new Vector3(-0.22, 1.165, -1.36), target: new Vector3(-0.22, 1.16, -1.86), fov: 42 })
  const live = useMemo<Pose>(() => ({ pos: new Vector3(), target: new Vector3(), fov: 30 }), [])
  const frame = useMemo(() => framing(size.width / size.height), [size])
  const shot = useMemo(() => (focus ? shotFor(focus, item, size.width, size.height).pose : null), [focus, item, size])
  const shotRef = useRef(shot)
  shotRef.current = shot
  const first = useRef(true)

  useEffect(() => { camera.layers.enable(1) }, [camera]) // LED lines, hidden from the floor mirror

  // begin a move
  useEffect(() => {
    if (!entered) return
    from.current = { pos: now.current.pos.clone(), target: now.current.target.clone(), fov: now.current.fov }
    const intro = first.current
    first.current = false
    const to = shotRef.current?.pos ?? new Vector3(3, 3, 5)
    const dist = from.current.pos.distanceTo(to)
    move.current.t = 0
    move.current.lift = intro ? 0.25 : clamp(dist * 0.09, 0, 0.5)
    const duration = world.reduced ? 0.01 : intro ? 4.2 : clamp(0.95 + dist * 0.16, 1.05, 2.1)
    const tween = gsap.to(move.current, {
      t: 1,
      duration,
      ease: intro ? 'power3.inOut' : 'power2.inOut',
      onUpdate: () => {
        // let the UI begin arriving just before the camera settles
        const s = useStore.getState()
        if (focus && !s.arrived && s.focus === focus && move.current.t > 0.93) s.set({ arrived: true })
      },
      onComplete: () => { if (focus && useStore.getState().focus === focus) useStore.getState().set({ arrived: true }) },
    })
    return () => void tween.kill()
  }, [focus, item, entered])

  useEffect(() => {
    if (!resetNonce) return
    Object.assign(orbit.current, { tTheta: HOME.theta, tPhi: HOME.phi, tZoom: HOME.zoom })
  }, [resetNonce])

  // limited orbit: drag, wheel, pinch, arrow keys
  useEffect(() => {
    const pts = new Map<string | number, { x: number; y: number }>()
    let pinch = 0
    const o = orbit.current
    const idle = () => !useStore.getState().focus && useStore.getState().entered
    const zoom = (k: number) => { o.tZoom = clamp(o.tZoom * k, ...LIMITS.zoom) }
    const down = (e: PointerEvent) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = 0 }
    const moveP = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        world.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
        world.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
      }
      const p = pts.get(e.pointerId)
      if (!p || !idle()) return
      const [dx, dy] = [e.clientX - p.x, e.clientY - p.y]
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pts.size === 1) {
        o.tTheta = clamp(o.tTheta - dx * 0.0034, ...LIMITS.theta)
        o.tPhi = clamp(o.tPhi - dy * 0.0026, ...LIMITS.phi)
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinch) zoom(pinch / d)
        pinch = d
      }
    }
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); pinch = 0 }
    const wheel = (e: WheelEvent) => { e.preventDefault(); if (idle()) zoom(Math.exp(clamp(e.deltaY, -120, 120) * 0.0011)) }
    const key = (e: KeyboardEvent) => {
      if (!idle() || useStore.getState().palette || (e.target as HTMLElement).closest?.('input,textarea,[role=dialog]')) return
      const k = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, -0.07], ArrowDown: [0, 0.07] }[e.key]
      if (!k) return
      o.tTheta = clamp(o.tTheta - k[0], ...LIMITS.theta)
      o.tPhi = clamp(o.tPhi + k[1], ...LIMITS.phi)
    }
    dom.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', moveP, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    dom.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', key)
    return () => {
      dom.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', moveP)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      dom.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
    }
  }, [dom])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const o = orbit.current
    world.smooth.x = MathUtils.damp(world.smooth.x, world.pointer.x, 3.2, dt)
    world.smooth.y = MathUtils.damp(world.smooth.y, world.pointer.y, 3.2, dt)
    o.theta = MathUtils.damp(o.theta, o.tTheta, 5, dt)
    o.phi = MathUtils.damp(o.phi, o.tPhi, 5, dt)
    o.zoom = MathUtils.damp(o.zoom, o.tZoom, 5, dt)

    let to: Pose
    if (shot && !(world.survey && !entered)) to = shot
    else {
      const k = world.reduced ? 0 : 1
      const th = o.theta + world.smooth.x * 0.045 * k
      const ph = o.phi - world.smooth.y * 0.026 * k
      const r = frame.radius * o.zoom
      // zooming in drifts the aim toward the desk, where the detail is
      const near = clamp((1 - o.zoom) / 0.48, 0, 1)
      live.target.copy(frame.target)
      live.target.x += near * 0.12
      live.target.y -= near * 0.06
      live.target.z -= near * 0.7
      live.pos.set(Math.sin(th) * Math.sin(ph), Math.cos(ph), Math.cos(th) * Math.sin(ph)).multiplyScalar(r).add(live.target)
      live.fov = frame.fov
      to = live
    }
    const n = now.current
    const m = move.current
    if (entered) {
      const a = from.current
      n.pos.lerpVectors(a.pos, to.pos, m.t)
      n.pos.y += Math.sin(m.t * Math.PI) * m.lift // arc over the chair and desk
      n.target.lerpVectors(a.target, to.target, m.t)
      n.fov = MathUtils.lerp(a.fov, to.fov, m.t)
    }
    const view = world.survey && !entered ? live : n
    camera.position.copy(view.pos)
    camera.lookAt(view.target)
    if (Math.abs(camera.fov - view.fov) > 0.001) { camera.fov = view.fov; camera.updateProjectionMatrix() }
  }, -1)

  return null
}
