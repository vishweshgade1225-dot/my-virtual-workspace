import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { BoxGeometry, CanvasTexture, Matrix4, MeshStandardMaterial, SRGBColorSpace, type BufferGeometry, type Group } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { portfolio } from '@/data/portfolio'
import { useStore } from '@/store/useStore'
import { blip } from '@/utils/sound'
import { world } from '../animation/world'
import { SHELF, bookPosition } from '../layout'
import { M } from '../materials/M'
import { rbox, rng } from '../materials/geometry'
import { mats } from '../materials/materials'
import { Interactive } from './Interactive'

const TITLES = ['Algorithms', 'Linear Algebra', 'Deep Learning', 'Statistics', 'Python', 'Networks', 'Operating Systems', 'Design', 'Data', 'SQL', 'Computer Vision', 'Language', 'Probability', 'Systems', 'The Web', 'Typography', 'Calculus', 'Graphs', 'Cities', 'Maps', 'Light', 'Notes', 'Travel', 'Patterns']
const COLORS = ['#26335e', '#8b3f2f', '#d9a35a', '#2f5d57', '#e8dcc6', '#5b4a92', '#1c2130', '#b5562f', '#7f8fb5', '#44603a', '#c9c0b0', '#3a2a4f']
const [COLS, ROWS] = [8, 3]

function spineAtlas() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 1152
  const g = c.getContext('2d')!
  TITLES.forEach((t, i) => {
    const x = (i % COLS) * 128
    const y = Math.floor(i / COLS) * 384
    const col = COLORS[(i * 5) % COLORS.length]
    const light = ['#d9a35a', '#e8dcc6', '#c9c0b0', '#7f8fb5'].includes(col)
    const ink = light ? '#1c2130' : '#f0e4cd'
    g.fillStyle = col
    g.fillRect(x, y, 128, 384)
    g.fillStyle = ink
    if (i % 3 === 0) { g.fillRect(x, y + 26, 128, 5); g.fillRect(x, y + 38, 128, 2); g.fillRect(x, y + 346, 128, 5) }
    if (i % 3 === 1) { g.globalAlpha = 0.9; g.fillRect(x, y + 300, 128, 50); g.globalAlpha = 1 }
    if (i % 3 === 2) { g.beginPath(); g.arc(x + 64, y + 334, 17, 0, 7); g.fill() }
    g.save()
    g.translate(x + 64, y + (i % 3 === 0 ? 192 : 160))
    g.rotate(Math.PI / 2)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 ${t.length > 13 ? 33 : 42}px "Bricolage Grotesque Variable", sans-serif`
    g.fillText(t, 0, 4, 262)
    g.restore()
  })
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

type Row = { level: number; from: number; to: number; seed: number }
const ROWS_OF_BOOKS: Row[] = [
  { level: 0, from: -0.41, to: 0.4, seed: 5 },
  { level: 1, from: -0.41, to: 0.1, seed: 12 },
  { level: 2, from: -0.12, to: 0.41, seed: 23 },
  { level: 3, from: 0.08, to: 0.41, seed: 31 },
  { level: 4, from: -0.41, to: -0.06, seed: 44 },
]

/** Every ordinary book in one mesh for covers and one for pages. */
function buildBooks() {
  const covers: BufferGeometry[] = []
  const pages: BufferGeometry[] = []
  for (const row of ROWS_OF_BOOKS) {
    const r = rng(row.seed)
    let x = row.from
    const base = SHELF.levels[row.level]
    while (x < row.to - 0.02) {
      const t = 0.017 + r() * 0.03
      const h = 0.2 + r() * 0.115
      const d = 0.16 + r() * 0.05
      if (x + t > row.to) break
      const last = x + t + 0.05 > row.to
      const m = new Matrix4().makeTranslation(SHELF.x + x + t / 2 + (last ? 0.012 : 0), base + h / 2, SHELF.z + SHELF.d / 2 - 0.045 - d / 2 - r() * 0.018)
      if (last) m.multiply(new Matrix4().makeRotationZ(0.09))
      const cell = Math.floor(r() * TITLES.length)
      const u0 = (cell % COLS) / COLS
      const v0 = 1 - (Math.floor(cell / COLS) + 1) / ROWS
      const g = new BoxGeometry(t, h, d)
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++) {
        const spine = i >= 16 && i < 20
        uv.setXY(i, u0 + (spine ? 0.004 + uv.getX(i) * 0.117 : 0.006), v0 + (spine ? 0.004 + uv.getY(i) * 0.325 : 0.32))
      }
      covers.push(g.applyMatrix4(m))
      pages.push(new BoxGeometry(t - 0.005, 0.002, d - 0.008).translate(0, h / 2 + 0.0004, 0).applyMatrix4(m))
      x += t + 0.0016
    }
  }
  return { covers: mergeGeometries(covers)!, pages: mergeGeometries(pages)! }
}

function EducationBook({ index }: { index: number }) {
  const e = portfolio.education[index]
  const active = useStore((s) => s.focus === 'education' && (s.item ?? portfolio.education[0].id) === e.id)
  const ref = useRef<Group>(null)
  const k = useRef({ v: 0 })
  const home = useMemo(() => bookPosition(index), [index])
  const { cover, spine } = useMemo(() => {
    const paint = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const g = c.getContext('2d')!
      g.fillStyle = e.bookColor
      g.fillRect(0, 0, w, h)
      draw(g)
      const t = new CanvasTexture(c)
      t.colorSpace = SRGBColorSpace
      t.anisotropy = 8
      return new MeshStandardMaterial({ map: t, roughness: 0.6 })
    }
    return {
      cover: paint(460, 640, (g) => {
        g.strokeStyle = '#f5e6c8'
        g.lineWidth = 5
        g.strokeRect(26, 26, 408, 588)
        g.fillStyle = '#f5e6c8'
        g.font = '750 46px "Bricolage Grotesque Variable", sans-serif'
        let y = 118
        for (const w of e.institution.split(' ')) { g.fillText(w, 56, y); y += 54 }
        g.font = '550 25px "Hanken Grotesk Variable", sans-serif'
        g.fillText(e.period, 56, 560)
        for (let i = 0; i < 7; i++) { g.globalAlpha = 0.5; g.lineWidth = 4; g.beginPath(); g.arc(460, 640, 90 + i * 34, Math.PI, Math.PI * 1.5); g.stroke() }
      }),
      spine: paint(110, 640, (g) => {
        g.fillStyle = '#f5e6c8'
        g.fillRect(0, 34, 110, 7)
        g.fillRect(0, 596, 110, 7)
        g.translate(55, 315)
        g.rotate(Math.PI / 2)
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = '750 50px "Bricolage Grotesque Variable", sans-serif'
        g.fillText(e.spine, 0, 3, 500)
      }),
    }
  }, [e])
  useEffect(() => () => [cover, spine].forEach((m) => { m.map?.dispose(); m.dispose() }), [cover, spine])
  useEffect(() => {
    const tw = gsap.to(k.current, { v: active ? 1 : 0, duration: world.reduced ? 0.01 : 1.15, delay: active && !world.reduced ? 0.45 : 0, ease: 'power3.inOut' })
    return () => void tw.kill()
  }, [active])
  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    const v = k.current.v
    const slide = Math.min(1, v * 2)
    const turn = Math.max(0, v * 2 - 1)
    const nudge = useStore.getState().hovered === 'education' ? 0.018 : 0
    g.position.set(home.x + turn * 0.02, home.y + turn * 0.0 + (world.reduced ? 0 : Math.sin(clock.elapsedTime * 1.4) * 0.004 * turn), home.z + Math.max(slide * 0.27, nudge))
    g.rotation.set(0, -turn * 1.38, 0)
  })
  const [t, h, d] = [0.05, 0.3, 0.21]
  return (
    <group ref={ref} position={home}>
      <Interactive id="education" part={e.id} hit={[t + 0.02, h + 0.02, d + 0.02]} onActivate={() => { useStore.getState().open('education', e.id); blip('open') }}>
        {/* covers, spine and page block, so it reads as a real book when it turns */}
        <M g={rbox(0.003, h, d, 0.001, 1)} m={cover} p={[-t / 2, 0, 0]} />
        <mesh material={cover} position={[t / 2 + 0.0017, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[d - 0.001, h - 0.001]} /></mesh>
        <M g={rbox(0.003, h, d, 0.001, 1)} m={spine} p={[t / 2, 0, 0]} />
        <M g={rbox(t + 0.003, h, 0.003, 0.001, 1)} m={spine} p={[0, 0, d / 2]} />
        <mesh material={spine} position={[0, 0, d / 2 + 0.0017]}><planeGeometry args={[t, h - 0.001]} /></mesh>
        <M g={rbox(t - 0.004, h - 0.012, d - 0.01, 0.001, 1)} m={mats.paper} p={[0, 0, 0]} quiet />
        <M g={rbox(0.008, 0.06, 0.001, 0.0004, 1)} m={mats.pillowAccent} p={[0.006, -h / 2 - 0.012, d / 2 - 0.02]} quiet />
      </Interactive>
    </group>
  )
}

export function Books() {
  const { covers, pages } = useMemo(buildBooks, [])
  const material = useMemo(() => new MeshStandardMaterial({ map: spineAtlas(), roughness: 0.68 }), [])
  useEffect(() => () => { covers.dispose(); pages.dispose(); material.map?.dispose(); material.dispose() }, [covers, pages, material])
  return (
    <>
      <mesh geometry={covers} material={material} castShadow receiveShadow />
      <mesh geometry={pages} material={mats.paper} />
      {portfolio.education.slice(0, 3).map((e, i) => <EducationBook key={e.id} index={i} />)}
    </>
  )
}
