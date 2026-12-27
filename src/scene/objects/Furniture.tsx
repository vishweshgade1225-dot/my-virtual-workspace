import { CatmullRomCurve3, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ROOM, SHELF } from '../layout'
import { M } from '../materials/M'
import { boxUV, cyl, lathe, once, rbox, warp } from '../materials/geometry'
import { mats } from '../materials/materials'

const soft = (key: string, w: number, h: number, d: number, r: number, fn: (x: number, y: number, z: number) => [number, number, number], seg = 8) =>
  once(key, () => boxUV(warp(new RoundedBoxGeometry(w, h, d, seg, r), fn)))

/** Subdivided box, so cushions can actually bulge and crease. */
const pillow = (key: string, w: number, h: number, t: number) =>
  once(key, () =>
    boxUV(
      warp(new SphereGeometry(1, 40, 28), (x, y, z) => {
        const sq = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.42)
        const [a, b] = [sq(x), sq(y)]
        const edge = Math.max(Math.abs(a), Math.abs(b))
        const pinch = 1 - 0.07 * (Math.abs(a) * Math.abs(b) < 0.75 ? 1 - Math.abs(Math.abs(a) - Math.abs(b)) : 0)
        return [a * (w / 2) * pinch, b * (h / 2) * pinch, z * (t / 2) * (1.05 - 0.35 * edge ** 3) + Math.sin(a * 5 + b * 3) * 0.004]
      }),
    ),
  )

export function Bed() {
  const w = 1.12
  const l = 2.02
  const duvet = once('duvet', () => {
    const g = new PlaneGeometry(w + 0.34, l * 0.62, 70, 70)
    return boxUV(
      warp(g, (x, y) => {
        const over = Math.max(0, Math.abs(x) - (w / 2 - 0.02))
        const wr = Math.sin(x * 9 + y * 4) * 0.007 + Math.sin(y * 15 - x * 5) * 0.005 + Math.sin(x * 23 + y * 17) * 0.0025
        const px = Math.sign(x) * (Math.min(Math.abs(x), w / 2 - 0.02) + Math.min(over, 0.035) + over * 0.04)
        const fold = Math.max(0, y - (l * 0.31 - 0.1)) * 0.35
        return [px, y, 0.028 + wr - Math.max(0, over - 0.012) * 0.98 + fold]
      }),
    )
  })
  const throwG = once('throw', () => {
    const g = new PlaneGeometry(w + 0.62, 0.58, 90, 30)
    warp(g, (x, y) => {
      const half = w / 2 + 0.012
      const over = Math.max(0, Math.abs(x) - half)
      const px = Math.sign(x) * (Math.min(Math.abs(x), half) + Math.min(over, 0.03) + Math.sin(y * 22) * over * 0.05)
      return [px, y + Math.sin(x * 4) * 0.02, 0.042 + Math.sin(y * 24 + x * 2) * 0.006 + Math.sin(x * 11) * 0.004 - Math.max(0, over - 0.01)]
    })
    return g
  })
  return (
    <group position={[ROOM.x0 + 0.62, 0, 0.12]}>
      <M g={rbox(w + 0.06, 0.13, l + 0.06, 0.018, 3, 'z')} m={mats.walnut} p={[0, 0.185, 0]} />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <M key={`${sx}${sz}`} g={cyl(0.024, 0.016, 0.13, 16)} m={mats.brass} p={[sx * (w / 2 - 0.08), 0.06, sz * (l / 2 - 0.1)]} />))}
      <M g={soft('matt', w, 0.21, l, 0.06, (x, y, z) => [x, y + (y > 0 ? Math.sin(x * 6) * 0.003 : 0), z], 6)} m={mats.sheet} p={[0, 0.345, 0]} />
      {/* upholstered headboard */}
      {[-1, 0, 1].map((i) => (
        <M key={i} g={soft('hb', 0.4, 0.62, 0.09, 0.035, (x, y, z) => [x, y, z + (z > 0 ? 0.018 * (1 - (x / 0.2) ** 2) * (1 - (y / 0.31) ** 2) : 0)], 8)} m={mats.cushion} p={[i * 0.4, 0.5, -l / 2 - 0.05]} />
      ))}
      <M g={duvet} m={mats.duvet} r={[-Math.PI / 2, 0, 0]} p={[0, 0.447, 0.34]} />
      <M g={throwG} m={mats.blanket} r={[-Math.PI / 2, 0, 0]} p={[0, 0.462, 0.62]} />
      <M g={pillow('p1', 0.5, 0.36, 0.15)} m={mats.pillow} r={[-0.95, 0.08, 0.04]} p={[-0.25, 0.545, -0.82]} />
      <M g={pillow('p1', 0.5, 0.36, 0.15)} m={mats.pillow} r={[-0.9, -0.1, -0.05]} p={[0.26, 0.55, -0.83]} />
      <M g={pillow('p2', 0.36, 0.34, 0.14)} m={mats.pillowAccent} r={[-0.72, 0.22, 0.16]} p={[0.12, 0.575, -0.62]} />
    </group>
  )
}

export function Bookcase() {
  const { x, z, w, h, d, levels } = SHELF
  return (
    <group position={[x, 0, z]}>
      {[-1, 1].map((s) => <M key={s} g={rbox(0.026, h, d, 0.005, 2, 'y')} m={mats.walnut} p={[s * (w / 2 - 0.013), h / 2, 0]} />)}
      <M g={rbox(w, 0.026, d + 0.006, 0.005)} m={mats.walnut} p={[0, h - 0.013, 0]} />
      <M g={rbox(w - 0.03, h - 0.05, 0.01, 0.002, 1, 'y')} m={mats.walnutDark} p={[0, h / 2, -d / 2 + 0.006]} />
      {levels.map((y) => <M key={y} g={rbox(w - 0.05, 0.024, d - 0.01, 0.004)} m={mats.walnut} p={[0, y - 0.012, 0]} />)}
      <M g={rbox(w - 0.05, 0.07, 0.02, 0.004)} m={mats.walnutDark} p={[0, 0.045, d / 2 - 0.03]} />
    </group>
  )
}

export function WallShelf() {
  return (
    <group position={[-0.25, 1.72, ROOM.z0 + 0.135]}>
      <M g={rbox(1.42, 0.032, 0.21, 0.006)} m={mats.walnutDark} />
      {[-0.55, 0.55].map((x) => <M key={x} g={rbox(0.018, 0.1, 0.18, 0.004)} m={mats.brass} p={[x, -0.06, -0.01]} />)}
    </group>
  )
}

/** Ergonomic chair with a curved mesh back. */
export function Chair() {
  const back = once('chairback', () => {
    const g = new PlaneGeometry(0.47, 0.6, 26, 30)
    return warp(g, (x, y) => {
      const t = (y + 0.3) / 0.6
      const w = 0.86 + 0.16 * Math.sin(t * Math.PI * 0.9)
      return [x * w, y, x * x * 1.05 + 0.055 * Math.sin((t - 0.12) * Math.PI) * -1 + (t > 0.75 ? (t - 0.75) * 0.16 : 0)]
    })
  })
  const frame = once('chairframe', () => {
    const pts: Vector3[] = []
    const n = 44
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const sq = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.55)
      const x0 = sq(Math.cos(a)) * 0.238
      const y = sq(Math.sin(a)) * 0.302
      const t = (y + 0.3) / 0.6
      const w = 0.86 + 0.16 * Math.sin(t * Math.PI * 0.9)
      const x = x0 * w
      pts.push(new Vector3(x, y, x0 * x0 * 1.05 - 0.055 * Math.sin((t - 0.12) * Math.PI) + (t > 0.75 ? (t - 0.75) * 0.16 : 0)))
    }
    return new TubeGeometry(new CatmullRomCurve3(pts, true), 120, 0.0125, 10, true)
  })
  const spine = once('spine', () => new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0.42, 0.06), new Vector3(0, 0.44, 0.27), new Vector3(0, 0.6, 0.29), new Vector3(0, 0.86, 0.255), new Vector3(0, 1.06, 0.29)]), 40, 0.019, 12))
  const arm = once('chairarm', () => new TubeGeometry(new CatmullRomCurve3([new Vector3(0.12, 0.42, 0.03), new Vector3(0.27, 0.43, 0.03), new Vector3(0.292, 0.5, 0.03), new Vector3(0.29, 0.64, 0.02)]), 24, 0.014, 10))
  return (
    <group position={[0.02, 0, -0.62]} rotation={[0, 0.62, 0]}>
      {/* five-star base */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5 + 0.3, 0]}>
          <M g={once('starleg', () => warp(rbox(0.3, 0.026, 0.044, 0.009).clone(), (x, y, z) => [x, y - (x + 0.15) * 0.13, z * (1.2 - (x + 0.15) * 1.4)]))} m={mats.darkAlu} p={[0.16, 0.105, 0]} />
          <M g={cyl(0.007, 0.007, 0.03, 8)} m={mats.blackMetal} p={[0.3, 0.062, 0]} quiet />
          {[-0.012, 0.012].map((o) => <M key={o} g={cyl(0.027, 0.027, 0.016, 20)} m={mats.rubber} r={[Math.PI / 2, 0, 0]} p={[0.305, 0.028, o]} />)}
        </group>
      ))}
      <M g={cyl(0.03, 0.036, 0.1, 20)} m={mats.blackMetal} p={[0, 0.13, 0]} />
      <M g={cyl(0.015, 0.015, 0.2, 16)} m={mats.aluminium} p={[0, 0.27, 0]} />
      <M g={rbox(0.24, 0.05, 0.26, 0.018, 3)} m={mats.blackMetal} p={[0, 0.39, 0.02]} />
      <M g={once('lever', () => new TubeGeometry(new CatmullRomCurve3([new Vector3(0.1, 0.39, 0), new Vector3(0.24, 0.385, -0.02), new Vector3(0.27, 0.39, -0.06)]), 12, 0.005, 8))} m={mats.blackMetal} quiet />
      <M g={soft('seat', 0.5, 0.085, 0.49, 0.038, (x, y, z) => [x * (1 - Math.max(0, z) * 0.12), y - (z < -0.12 ? (z + 0.12) ** 2 * 1.7 : 0) + (y > 0 ? x * x * 0.24 - 0.006 : 0), z], 10)} m={mats.cushion} p={[0, 0.462, 0]} />
      <M g={spine} m={mats.darkAlu} />
      <group position={[0, 0.79, 0.25]} rotation={[0.1, 0, 0]}>
        <M g={back} m={mats.mesh} />
        <M g={frame} m={mats.softPlastic} />
        <M g={soft('lumbar', 0.34, 0.1, 0.03, 0.014, (x, y, z) => [x, y, z + x * x * 1.05], 6)} m={mats.cushion} p={[0, -0.13, -0.05]} />
      </group>
      <M g={soft('headrest', 0.27, 0.12, 0.05, 0.022, (x, y, z) => [x, y, z + x * x * 1.3 - 0.01], 8)} m={mats.cushion} p={[0, 1.17, 0.275]} r={[0.18, 0, 0]} />
      {[1, -1].map((s) => (
        <group key={s} scale={[s, 1, 1]}>
          <M g={arm} m={mats.darkAlu} />
          <M g={soft('armpad', 0.085, 0.028, 0.25, 0.013, (x, y, z) => [x, y - (Math.abs(z) > 0.09 ? (Math.abs(z) - 0.09) * 0.12 : 0), z], 4)} m={mats.softPlastic} p={[0.285, 0.652, 0]} />
        </group>
      ))}
    </group>
  )
}

export function Rug() {
  const g = once('rug', () => new PlaneGeometry(2.55, 1.8, 1, 1))
  return (
    <group position={[0.35, 0, 0.55]} rotation={[0, 0.0, 0]}>
      <M g={rbox(2.57, 0.014, 1.82, 0.006, 2)} m={mats.knit} p={[0, 0.007, 0]} quiet />
      <M g={g} m={mats.rug} r={[-Math.PI / 2, 0, 0]} p={[0, 0.0148, 0]} quiet />
      {/* fringe */}
      {[-1, 1].map((s) =>
        Array.from({ length: 46 }, (_, i) => (
          <M key={`${s}${i}`} g={rbox(0.05, 0.005, 0.009, 0.002, 1)} m={mats.knit} p={[s * 1.305, 0.004, -0.88 + i * 0.0391]} r={[0, Math.sin(i * 7.3) * 0.28, 0]} quiet />
        )),
      )}
    </group>
  )
}

/** Knitted pouf: 16 fat braids. */
export function Pouf() {
  return (
    <group position={[1.75, 0.2, 0.5]}>
      {Array.from({ length: 18 }, (_, i) => (
        <M key={i} g={once('poufrib', () => { const g = new TorusGeometry(0.15, 0.062, 14, 30, Math.PI); return warp(g, (x, y, z) => [x * 1.0, y * 1.05, z * 1.05]) })} m={mats.knit} r={[0, (i * Math.PI * 2) / 18, -Math.PI / 2]} p={[Math.cos((i * Math.PI * 2) / 18) * 0.085, 0, -Math.sin((i * Math.PI * 2) / 18) * 0.085]} />
      ))}
      <M g={cyl(0.03, 0.035, 0.02, 20)} m={mats.leather} p={[0, 0.205, 0]} />
    </group>
  )
}

export function FloorLamp() {
  return (
    <group position={[2.28, 0, -0.95]}>
      <M g={lathe([[0, 0], [0.14, 0], [0.145, 0.006], [0.14, 0.016], [0.02, 0.024], [0.012, 0.05]])} m={mats.blackMetal} />
      <M g={cyl(0.009, 0.009, 1.46, 12)} m={mats.brass} p={[0, 0.76, 0]} />
      <M g={cyl(0.014, 0.014, 0.05, 12)} m={mats.brass} p={[0, 1.3, 0]} />
    </group>
  )
}
