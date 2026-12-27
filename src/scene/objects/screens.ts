import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { portfolio as P } from '@/data/portfolio'
import { world } from '../animation/world'

type Draw = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void
const MONO = '"JetBrains Mono Variable", ui-monospace, monospace'
const SANS = '"Hanken Grotesk Variable", system-ui, sans-serif'
const C = { bg: '#0a0e1c', panel: '#111830', line: '#223058', blue: '#5b97ff', violet: '#a58cff', amber: '#ffb566', text: '#dfe6ff', dim: '#6b7aa8', green: '#6fe0b0' }

let slot = 0
/** A canvas that repaints a few times a second. Paints are staggered so two never land on one frame. */
export function useScreen(w: number, h: number, fps: number, draw: Draw) {
  const s = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const g = c.getContext('2d')!
    draw(g, w, h, 0)
    const texture = new CanvasTexture(c)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return { g, texture, next: 0.1 * (slot++ % 5), painted: false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, fps])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (t < s.next || (world.reduced && s.painted && fps > 1)) return
    s.next = t + 1 / fps
    s.painted = t > 1.5
    draw(s.g, w, h, t)
    s.texture.needsUpdate = true
  })
  return s.texture
}

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  if (fill) { g.fillStyle = fill; g.fill() }
  if (stroke) { g.strokeStyle = stroke; g.stroke() }
}

const CODE: [string, string][][] = [
  [['from', C.violet], [' ideas ', C.text], ['import', C.violet], [' curiosity', C.blue]],
  [],
  [['class', C.violet], [' Vishwesh', C.amber], ['(Developer):', C.text]],
  [['    focus', C.text], [' = ', C.dim], ['["AI", "data", "web"]', C.green]],
  [],
  [['    def', C.violet], [' build', C.blue], ['(self, idea):', C.text]],
  [['        sketch', C.blue], ['(idea)', C.text]],
  [['        code', C.blue], ['(idea)', C.text]],
  [['        return', C.violet], [' ship', C.blue], ['(idea)', C.text]],
  [],
  [['me', C.text], [' = ', C.dim], ['Vishwesh', C.amber], ['()', C.text]],
  [['while', C.violet], [' me.', C.text], ['curious', C.blue], [':', C.text]],
  [['    me.', C.text], ['build', C.blue], ['(next_idea)', C.text]],
]

/** Main monitor: an editor typing itself, beside a slowly turning map of skills. */
export const drawSkills: Draw = (g, w, h, t) => {
  g.fillStyle = C.bg
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#0e1428'
  g.fillRect(0, 0, w * 0.46, h)
  ;['#ff6b6b', '#ffc56b', '#6fe0b0'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(22 + i * 17, 22, 5, 0, 7); g.fill() })
  g.font = `500 14px ${MONO}`
  g.fillStyle = C.dim
  g.fillText('vishwesh.py', 84, 27)
  const total = CODE.reduce((a, l) => a + l.reduce((b, [s]) => b + s.length, 0) + 1, 0)
  let budget = Math.min(total, (t * 15) % (total + 130))
  g.font = `500 17px ${MONO}`
  CODE.forEach((line, i) => {
    const y = 68 + i * 27
    g.fillStyle = '#34416d'
    g.fillText(String(i + 1).padStart(2), 16, y)
    let x = 52
    for (const [s, col] of line) {
      if (budget <= 0) return
      const part = s.slice(0, Math.max(0, budget))
      g.fillStyle = col
      g.fillText(part, x, y)
      x += g.measureText(part).width
      budget -= s.length
      if (budget <= 0) { g.fillStyle = C.amber; g.fillRect(x + 2, y - 14, 9, 18) }
    }
    budget -= 1
  })
  // skill map
  const cx = w * 0.735
  const cy = h * 0.52
  g.fillStyle = C.dim
  g.font = `600 14px ${SANS}`
  g.fillText('SKILL MAP', w * 0.49, 30)
  P.skills.forEach((grp, i) => {
    const a = (i / P.skills.length) * Math.PI * 2 + t * 0.07
    const x = cx + Math.cos(a) * w * 0.17
    const y = cy + Math.sin(a) * h * 0.3
    const col = [C.blue, C.violet, C.amber, C.green, '#ff8fb1', '#7fd4ff'][i % 6]
    g.strokeStyle = C.line
    g.lineWidth = 1.5
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke()
    const p = (t * 0.35 + i * 0.17) % 1
    g.fillStyle = col
    g.beginPath(); g.arc(cx + (x - cx) * p, cy + (y - cy) * p, 2.6, 0, 7); g.fill()
    grp.skills.forEach((_, j) => {
      const b = a + (j / grp.skills.length) * Math.PI * 2 + t * 0.2
      g.globalAlpha = 0.75
      g.beginPath(); g.arc(x + Math.cos(b) * 37, y + Math.sin(b) * 37, 3, 0, 7); g.fill()
      g.globalAlpha = 1
    })
    g.beginPath(); g.arc(x, y, 22, 0, 7); g.fillStyle = C.panel; g.fill(); g.lineWidth = 2.5; g.strokeStyle = col; g.stroke()
    g.fillStyle = C.text
    g.font = `650 13px ${SANS}`
    g.textAlign = 'center'
    g.fillText(grp.label.split(' ')[0], x, y + 4.5)
  })
  g.beginPath(); g.arc(cx, cy, 31, 0, 7); g.fillStyle = C.blue; g.fill()
  g.fillStyle = '#071026'
  g.font = `800 23px ${SANS}`
  g.fillText(P.initials, cx, cy + 8)
  g.textAlign = 'left'
}

/** Second monitor: the timeline. */
export const drawTimeline: Draw = (g, w, h, t) => {
  g.fillStyle = '#0c0f1f'
  g.fillRect(0, 0, w, h)
  g.fillStyle = C.text
  g.font = `700 27px ${SANS}`
  g.fillText('Experience', 40, 54)
  const y0 = 96
  const gap = (h - y0 - 22) / P.experience.length
  g.strokeStyle = C.line
  g.lineWidth = 3
  g.beginPath(); g.moveTo(56, y0 + 10); g.lineTo(56, h - 30); g.stroke()
  const run = (t * 0.12) % 1
  g.strokeStyle = C.violet
  g.beginPath(); g.moveTo(56, y0 + 10 + run * (h - y0 - 70)); g.lineTo(56, y0 + 40 + run * (h - y0 - 70)); g.stroke()
  P.experience.forEach((e, i) => {
    const y = y0 + i * gap
    const on = Math.floor(t / 3) % P.experience.length === i
    rr(g, 86, y - 12, w - 126, gap - 14, 12, on ? '#1b2348' : '#12172e', on ? C.violet : '#1d2648')
    g.beginPath(); g.arc(56, y + 14, on ? 10 : 7, 0, 7); g.fillStyle = on ? C.amber : C.violet; g.fill()
    g.fillStyle = C.text
    g.font = `650 19px ${SANS}`
    g.fillText(e.role, 106, y + 14)
    g.fillStyle = C.blue
    g.font = `500 16px ${SANS}`
    g.fillText(e.company, 106, y + 37)
    g.fillStyle = C.dim
    g.textAlign = 'right'
    g.fillText(e.period || e.kind, w - 58, y + 14)
    g.textAlign = 'left'
  })
}

const shots: HTMLImageElement[] = []
export function preloadLaptopShots() {
  if (shots.length) return
  P.projects.filter((p) => p.featured && p.screenshots?.length).slice(0, 6).forEach((p) => {
    const i = new Image()
    i.src = p.screenshots![0].src
    shots.push(i)
  })
}

/** Laptop: a slideshow of real project screenshots. */
export const drawProjects: Draw = (g, w, h, t) => {
  g.fillStyle = '#0b0f1d'
  g.fillRect(0, 0, w, h)
  g.fillStyle = C.text
  g.font = `700 24px ${SANS}`
  g.fillText('Projects', 28, 42)
  g.fillStyle = C.dim
  g.font = `500 15px ${SANS}`
  g.textAlign = 'right'
  g.fillText(`${P.projects.length} builds`, w - 28, 40)
  g.textAlign = 'left'
  const featured = P.projects.filter((p) => p.featured && p.screenshots?.length)
  const cols = 3
  const cw = (w - 56 - 2 * 16) / cols
  const ch = (h - 74 - 16 - 22) / 2
  shots.forEach((img, i) => {
    const x = 28 + (i % cols) * (cw + 16)
    const y = 64 + Math.floor(i / cols) * (ch + 16)
    const on = Math.floor(t / 2.2) % shots.length === i
    g.save()
    rr(g, x, y, cw, ch, 10, '#141b34')
    g.clip()
    if (img.complete && img.naturalWidth) {
      const s = Math.max(cw / img.naturalWidth, (ch - 30) / img.naturalHeight)
      g.drawImage(img, x, y, img.naturalWidth * s, img.naturalHeight * s)
      g.fillStyle = on ? 'rgba(8,12,28,0)' : 'rgba(8,12,28,.38)'
      g.fillRect(x, y, cw, ch - 30)
    }
    g.fillStyle = on ? '#26336a' : '#141b34'
    g.fillRect(x, y + ch - 30, cw, 30)
    g.fillStyle = C.text
    g.font = `600 13px ${SANS}`
    g.fillText(featured[i]?.title ?? '', x + 10, y + ch - 11)
    g.restore()
    if (on) { g.lineWidth = 3; rr(g, x, y, cw, ch, 10, undefined, C.amber) }
  })
}

export const drawPhone: Draw = (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, h)
  grd.addColorStop(0, '#1b2a6b')
  grd.addColorStop(0.55, '#6b4bb8')
  grd.addColorStop(1, '#e48a55')
  g.fillStyle = grd
  g.fillRect(0, 0, w, h)
  const now = new Date()
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.font = `600 58px ${SANS}`
  g.fillText(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }), w / 2, 130)
  g.font = `500 17px ${SANS}`
  g.fillText(now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), w / 2, 66)
  g.textAlign = 'left'
  rr(g, 18, 250, w - 36, 92, 18, 'rgba(12,14,34,.5)')
  g.fillStyle = '#fff'
  g.font = `650 17px ${SANS}`
  g.fillText('Say hello', 38, 284)
  g.font = `500 14px ${SANS}`
  g.fillStyle = 'rgba(255,255,255,.8)'
  g.fillText('Tap to message me', 38, 310)
}

export const drawClock: Draw = (g, w, h) => {
  g.fillStyle = '#05070d'
  g.fillRect(0, 0, w, h)
  const now = new Date()
  const blink = now.getSeconds() % 2 === 0
  const [hh, mm] = [now.getHours(), now.getMinutes()].map((n) => String(n).padStart(2, '0'))
  const seg = (ch: string, x: number, y: number, s: number) => {
    const map: Record<string, number> = { 0: 0b1110111, 1: 0b0010010, 2: 0b1011101, 3: 0b1011011, 4: 0b0111010, 5: 0b1101011, 6: 0b1101111, 7: 0b1010010, 8: 0b1111111, 9: 0b1111011 }
    const b = map[ch]
    const L = s
    const T = s * 0.17
    const bars: [number, number, number, number][] = [[T, 0, L - 2 * T, T], [0, T, T, L - 1.5 * T], [L - T, T, T, L - 1.5 * T], [T, L - T / 2, L - 2 * T, T], [0, L + T / 2, T, L - 1.5 * T], [L - T, L + T / 2, T, L - 1.5 * T], [T, 2 * L - T, L - 2 * T, T]]
    bars.forEach(([bx, by, bw, bh], i) => rr(g, x + bx + 1.5, y + by + 1.5, bw - 3, bh - 3, 3, b & (1 << (6 - i)) ? '#ffb566' : '#1a1410'))
  }
  const s = 52
  seg(hh[0], 24, 14, s)
  seg(hh[1], 90, 14, s)
  seg(mm[0], 180, 14, s)
  seg(mm[1], 246, 14, s)
  g.fillStyle = blink ? '#ffb566' : '#1a1410'
  rr(g, 156, 38, 9, 9, 2, g.fillStyle)
  rr(g, 156, 74, 9, 9, 2, g.fillStyle)
}
