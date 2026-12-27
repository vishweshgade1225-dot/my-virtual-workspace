import gsap from 'gsap'
import { prefersReducedMotion } from '@/utils/device'

/** Values read every frame. Kept outside React so animating them never re-renders anything. */
export const world = {
  /** 0 = night, 1 = day. Everything in the room blends on this. */
  day: 0,
  /** Lamp brightness, with its own little flicker. */
  lamp: 1,
  pointer: { x: 0, y: 0 },
  smooth: { x: 0, y: 0 },
  steam: 1,
  reduced: false,
  /** While loading: look at the whole room, to upload everything and time real frames. */
  survey: false,
}

export const mix = (night: number, day: number) => night + (day - night) * world.day

export function setDay(day: boolean, instant = false) {
  gsap.killTweensOf(world, 'day,lamp')
  const quick = instant || prefersReducedMotion()
  gsap.to(world, { day: day ? 1 : 0, duration: quick ? 0.01 : 2.6, ease: 'power2.inOut' })
  if (day) gsap.to(world, { lamp: 0, duration: 0.08 })
  else gsap.to(world, { keyframes: [{ lamp: 0.7, duration: 0.05 }, { lamp: 0.1, duration: 0.07 }, { lamp: 1, duration: 0.25 }] })
}

/** Terminal → 3D keyboard. */
type KeyListener = (key: string) => void
const listeners = new Set<KeyListener>()
export const keyBus = {
  emit: (k: string) => listeners.forEach((l) => l(k)),
  on: (l: KeyListener) => {
    listeners.add(l)
    return () => void listeners.delete(l)
  },
}
