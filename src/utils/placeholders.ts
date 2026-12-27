import { portfolio as P } from '@/data/portfolio'
import type { Certification } from '@/data/types'

const SANS = '"Hanken Grotesk Variable", system-ui, sans-serif'
const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif'

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}
function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number, max = 4) {
  let line = ''
  let n = 0
  for (const word of text.split(' ')) {
    if (g.measureText(line + word).width > w && line) {
      g.fillText(line, x, y + n * lh)
      line = ''
      if (++n >= max) return y + n * lh
    }
    line += word + ' '
  }
  g.fillText(line, x, y + n * lh)
  return y + (n + 1) * lh
}

export function paintResume() {
  const [c, g] = canvas(620, 877)
  g.fillStyle = '#fbf8f2'
  g.fillRect(0, 0, 620, 877)
  g.fillStyle = '#1b2340'
  g.font = `750 42px ${DISPLAY}`
  g.fillText(P.name, 48, 82)
  g.fillStyle = '#4a5cae'
  g.font = `600 18px ${SANS}`
  g.fillText(P.title, 48, 110)
  let y = 152
  const h = (s: string) => {
    g.fillStyle = '#c9782e'
    g.font = `750 15px ${SANS}`
    g.fillText(s, 48, y)
    g.fillStyle = '#ddd5c7'
    g.fillRect(48, y + 9, 524, 1.5)
    y += 32
  }
  const row = (a: string, b: string) => {
    g.fillStyle = '#232a42'
    g.font = `650 15px ${SANS}`
    g.fillText(a, 48, y)
    g.fillStyle = '#717a92'
    g.font = `500 13.5px ${SANS}`
    y = wrap(g, b, 48, y + 20, 520, 18, 2) + 9
  }
  h('Education')
  P.education.forEach((e) => row(e.institution, `${e.degree}, ${e.period}`))
  y += 8
  h('Experience')
  P.experience.forEach((e) => row(`${e.role}, ${e.company}`, e.summary))
  y += 8
  h('Projects')
  P.projects.filter((p) => p.featured).slice(0, 4).forEach((p) => row(p.title, p.tagline))
  return c
}

export function paintCertificate(cert: Certification, index: number) {
  const [c, g] = canvas(800, 580)
  const accent = ['#3d6be0', '#8a63d8', '#c9782e', '#2f8f74'][index % 4]
  g.fillStyle = '#faf5ea'
  g.fillRect(0, 0, 800, 580)
  // guilloche-style border
  g.strokeStyle = accent
  g.globalAlpha = 0.5
  g.lineWidth = 1.2
  for (let k = 0; k < 5; k++) {
    g.beginPath()
    for (let i = 0; i <= 1400; i++) {
      const p = i / 1400
      const per = p * 4
      const s = Math.sin(p * Math.PI * 180 + k * 1.25) * 9
      const [x, y] = per < 1 ? [30 + per * 740, 30 + s] : per < 2 ? [770 + s, 30 + (per - 1) * 520] : per < 3 ? [770 - (per - 2) * 740, 550 + s] : [30 + s, 550 - (per - 3) * 520]
      if (i) g.lineTo(x, y)
      else g.moveTo(x, y)
    }
    g.stroke()
  }
  g.globalAlpha = 1
  g.textAlign = 'center'
  g.fillStyle = accent
  g.font = `650 21px ${SANS}`
  g.fillText('Certificate', 400, 118)
  // Never let the drawing pass for the real document
  g.fillStyle = '#a4561a'
  g.font = `600 17px ${SANS}`
  g.fillText('Illustration, scan to be added', 400, 527)
  g.fillStyle = '#1b2340'
  g.font = `700 52px ${DISPLAY}`
  g.fillText(P.name, 400, 208)
  g.fillStyle = '#5c6580'
  g.font = `500 21px ${SANS}`
  g.fillText('for completing', 400, 256)
  g.fillStyle = '#1b2340'
  g.font = `650 32px ${DISPLAY}`
  g.fillText(cert.title, 400, 308, 640)
  g.fillStyle = '#5c6580'
  g.font = `550 24px ${SANS}`
  g.fillText(cert.issuer + (cert.date ? `, ${cert.date}` : ''), 400, 356)
  // seal
  g.translate(400, 446)
  g.fillStyle = accent
  g.beginPath()
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const r = i % 2 ? 45 : 40
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  g.fill()
  g.strokeStyle = '#faf5ea'
  g.lineWidth = 2.5
  g.beginPath(); g.arc(0, 0, 32, 0, 7); g.stroke()
  g.beginPath(); g.moveTo(-13, 1); g.lineTo(-4, 11); g.lineTo(15, -11); g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke()
  return c
}

/** Shown in the frame until a real photo is added: a small illustrated self-portrait at the desk. */
export function paintPortrait() {
  const [c, g] = canvas(560, 720)
  const bg = g.createLinearGradient(0, 0, 0, 720)
  bg.addColorStop(0, '#2a3a86')
  bg.addColorStop(0.6, '#7d5cc4')
  bg.addColorStop(1, '#f0975a')
  g.fillStyle = bg
  g.fillRect(0, 0, 560, 720)
  g.fillStyle = 'rgba(255,214,160,.9)'
  g.beginPath(); g.arc(395, 205, 74, 0, 7); g.fill()
  // hills
  g.fillStyle = 'rgba(30,26,74,.55)'
  g.beginPath(); g.moveTo(0, 520); g.bezierCurveTo(150, 400, 260, 560, 560, 430); g.lineTo(560, 720); g.lineTo(0, 720); g.fill()
  // shoulders, neck, head, hair
  g.fillStyle = '#141a38'
  g.beginPath(); g.moveTo(60, 720); g.bezierCurveTo(74, 560, 180, 540, 280, 540); g.bezierCurveTo(380, 540, 486, 560, 500, 720); g.fill()
  g.fillStyle = '#c58a63'
  g.beginPath(); g.roundRect(240, 440, 80, 130, 34); g.fill()
  g.fillStyle = '#d99b72'
  g.beginPath(); g.ellipse(280, 372, 88, 112, 0, 0, 7); g.fill()
  g.fillStyle = '#1a1530'
  g.beginPath(); g.moveTo(186, 372); g.bezierCurveTo(168, 236, 246, 214, 290, 222); g.bezierCurveTo(360, 212, 396, 276, 374, 372); g.bezierCurveTo(366, 318, 340, 308, 296, 312); g.bezierCurveTo(240, 316, 204, 306, 186, 372); g.fill()
  g.strokeStyle = '#1a1530'
  g.lineWidth = 7
  g.beginPath(); g.roundRect(208, 366, 60, 44, 16); g.roundRect(292, 366, 60, 44, 16); g.moveTo(268, 384); g.lineTo(292, 384); g.stroke()
  g.lineCap = 'round'
  g.lineWidth = 6
  g.beginPath(); g.arc(280, 420, 34, 0.45, Math.PI - 0.45); g.stroke()
  g.strokeStyle = '#ffb566'
  g.lineWidth = 5
  g.beginPath(); g.moveTo(230, 560); g.quadraticCurveTo(280, 606, 330, 560); g.stroke()
  return c
}

/** Generative wall art. */
export function paintArt(kind: 0 | 1) {
  const [c, g] = canvas(600, 820)
  if (kind === 0) {
    g.fillStyle = '#efe6d6'
    g.fillRect(0, 0, 600, 820)
    g.fillStyle = '#d4703a'
    g.beginPath(); g.arc(318, 280, 150, 0, 7); g.fill()
    g.lineWidth = 3.4
    for (let i = 0; i < 40; i++) {
      g.beginPath()
      g.strokeStyle = i % 7 === 0 ? '#5a4bb0' : '#1d2748'
      for (let x = 40; x <= 560; x += 5) {
        const e = Math.exp(-(((x - 300) / 130) ** 2))
        const y = 330 + i * 10.6 - e * (62 + 46 * Math.sin(i * 0.62 + x * 0.022)) - Math.sin(x * 0.05 + i) * 2
        if (x === 40) g.moveTo(x, y)
        else g.lineTo(x, y)
      }
      g.stroke()
    }
  } else {
    g.fillStyle = '#151c38'
    g.fillRect(0, 0, 600, 820)
    // a tidy neural network, drawn as a constellation
    const layers = [4, 6, 6, 3]
    const pts = layers.map((n, l) => Array.from({ length: n }, (_, i) => [100 + l * 133, 410 + (i - (n - 1) / 2) * 104] as const))
    pts.slice(0, -1).forEach((a, l) => a.forEach((p, i) => pts[l + 1].forEach((q, j) => {
      g.strokeStyle = (i * 3 + j * 5 + l) % 7 === 0 ? '#ffb566' : 'rgba(140,160,240,.3)'
      g.lineWidth = (i * 3 + j * 5 + l) % 7 === 0 ? 3 : 1.4
      g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke()
    })))
    pts.flat().forEach(([x, y], i) => {
      g.fillStyle = i % 4 === 0 ? '#ffb566' : i % 3 === 0 ? '#a58cff' : '#7ba6ff'
      g.beginPath(); g.arc(x, y, i % 4 === 0 ? 17 : 13, 0, 7); g.fill()
    })
  }
  return c
}

/** Data URLs for the 2D interface. No three.js involved, so the classic site stays light. */
export const portraitImage = () => paintPortrait().toDataURL('image/webp', 0.9)
export const drawCertificateImage = (c: Certification, i: number) => paintCertificate(c, i).toDataURL('image/webp', 0.92)
