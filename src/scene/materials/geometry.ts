import { BufferAttribute, BufferGeometry, CylinderGeometry, LatheGeometry, Vector2 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const cache = new Map<string, BufferGeometry>()
const memo = <T extends BufferGeometry>(key: string, make: () => T): T => {
  let g = cache.get(key)
  if (!g) cache.set(key, (g = make()))
  return g as T
}

/** World-scale box mapping, so wood grain and fabric are the right size on every part. */
export function boxUV(g: BufferGeometry, scale = 1, along: 'x' | 'y' | 'z' = 'x') {
  const p = g.attributes.position
  const n = g.attributes.normal
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const [nx, ny, nz] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]
    let a: number
    let b: number
    if (ny >= nx && ny >= nz) [a, b] = along === 'z' ? [z, x] : [x, z]
    else if (nz >= nx) [a, b] = along === 'y' ? [y, x] : [x, y]
    else [a, b] = along === 'y' ? [y, z] : [z, y]
    uv[i * 2] = a * scale + 0.13
    uv[i * 2 + 1] = b * scale + 0.37
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  return g
}

/** Rounded box: every hard edge in the room catches a little light. */
export const rbox = (w: number, h: number, d: number, r = 0.006, seg = 2, along: 'x' | 'y' | 'z' = 'x') =>
  memo(`rb${w}|${h}|${d}|${r}|${seg}|${along}`, () => boxUV(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), 1, along))

export const cyl = (r1: number, r2: number, h: number, seg = 24, open = false) =>
  memo(`cy${r1}|${r2}|${h}|${seg}|${open}`, () => new CylinderGeometry(r1, r2, h, seg, 1, open))

export const lathe = (pts: [number, number][], seg = 40) =>
  memo(`la${pts.flat().join()}|${seg}`, () => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), seg))

/** Reshape a geometry in place, then fix its normals. */
export function warp(g: BufferGeometry, fn: (x: number, y: number, z: number) => [number, number, number]) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(p.getX(i), p.getY(i), p.getZ(i)))
  g.computeVertexNormals()
  return g
}

export const once = memo

/** Small repeatable random generator, so the room is identical on every visit. */
export function rng(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
