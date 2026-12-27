import { portfolio } from '@/data/portfolio'
import { world } from '@/scene/animation/world'
import { useStore, type FocusId } from '@/store/useStore'
import { blip } from './sound'

/** Everything a visitor can do, callable from the room, dock, palette, terminal and robot alike. */
export function goTo(id: FocusId, item: string | null = null) {
  useStore.getState().set({ assistant: false, tutorial: false })
  useStore.getState().open(id, item)
  blip('open')
}

export function backToRoom() {
  if (!useStore.getState().focus) return
  useStore.getState().close()
  blip('close')
}

let last = -1
export function sipCoffee(quiet = false) {
  const facts = portfolio.funFacts
  let i = Math.floor(Math.random() * facts.length)
  if (i === last) i = (i + 1) % facts.length
  last = i
  world.steam = 3.2
  if (!quiet) useStore.getState().notify(facts[i], 'coffee')
  return facts[i]
}

export function flipLamp() {
  useStore.getState().toggleTheme()
  blip('lamp')
}

export const canFullscreen = () => !!document.documentElement.requestFullscreen
export function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen?.().catch(() => useStore.getState().notify('This browser didn’t allow full screen.'))
}
