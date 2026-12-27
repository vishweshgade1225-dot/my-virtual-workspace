import { Vector3 } from 'three'
import { portfolio } from '@/data/portfolio'
import type { FocusId } from '@/store/useStore'

/** Metres. The room is an open corner: back wall at -z, window wall at -x. */
export const ROOM = { x0: -2.6, x1: 2.6, z0: -2.2, z1: 2.4, h: 2.9, wall: 0.12 }
export const DESK = { x: 0, z: -1.73, w: 3.0, d: 0.84, y: 0.75 }
export const WINDOW = { z: -0.25, y: 1.72, w: 2.2, h: 1.5 }
export const SHELF = { x: 2.08, z: -2.03, w: 0.92, h: 2.16, d: 0.3, levels: [0.1, 0.52, 0.94, 1.36, 1.78] }

export const MONITOR = { w: 0.64, h: 0.36 }
export const MAIN_MONITOR = { pos: [-0.22, 1.16, -1.86] as const, rot: 0 }
export const SIDE_MONITOR = { pos: [0.47, 1.16, -1.8] as const, rot: -0.3 }
export const LAPTOP = { pos: [-0.99, 0.752, -1.6] as const, rot: 0.38, w: 0.312, h: 0.195, tilt: 0.3 }
export const PC = { pos: [1.27, 0.752, -1.79] as const, w: 0.215, h: 0.46, d: 0.44 }

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
const dir = (x: number, y: number, z: number) => new Vector3(x, y, z).normalize()

/** Something the camera can frame: a flat w×h patch facing `normal`. */
export interface Anchor {
  center: Vector3
  normal: Vector3
  w: number
  h: number
  /** 'screen' puts the UI exactly on the object. 'panel' shows it beside the object. */
  kind: 'screen' | 'panel'
}

const lapC = Math.cos(LAPTOP.rot)
const lapS = Math.sin(LAPTOP.rot)
/** Laptop-local → world (rotation about y only). */
const lap = (x: number, y: number, z: number) =>
  v(LAPTOP.pos[0] + x * lapC + z * lapS, LAPTOP.pos[1] + y, LAPTOP.pos[2] - x * lapS + z * lapC)
export const LAPTOP_HINGE = { y: 0.016, z: -0.108, screenMid: 0.112 }
const lid = LAPTOP_HINGE.screenMid

export const PHONE_REST = { pos: v(0.3, 0.7625, -1.44), rot: [-Math.PI / 2, 0, 0.12] as const }
export const PHONE_LIFT = { pos: v(0.3, 1.12, -1.12), normal: dir(0.12, 0.06, 1) }
export const PHONE = { w: 0.072, h: 0.152 }
export const DOC_REST = { pos: v(0.82, 0.7545, -1.5), rot: [-Math.PI / 2, 0, -0.14] as const }
export const DOC_LIFT = { pos: v(0.72, 1.2, -1.05), normal: dir(0.1, 0.08, 1) }
export const DOC = { w: 0.21, h: 0.297 }

export const certPosition = (i: number) => i < 2 ? v(0.86 + i * 0.47, 1.84, -2.165) : v(1.33 - (i - 2) * 0.47, 2.24, -2.165)
export const CERT = { w: 0.4, h: 0.294 }
export const FRAME = { pos: v(-0.73, 1.862, -2.06), w: 0.21, h: 0.27 }
export const bookPosition = (i: number) => v(1.93 + i * 0.075, SHELF.levels[3] + 0.155, SHELF.z + 0.02)

const indexOf = (arr: { id: string }[], id: string | null) => Math.max(0, arr.findIndex((x) => x.id === id))

export function anchorFor(id: FocusId, item: string | null): Anchor {
  switch (id) {
    case 'projects':
      return {
        center: lap(0, LAPTOP_HINGE.y + lid * Math.cos(LAPTOP.tilt), LAPTOP_HINGE.z - lid * Math.sin(LAPTOP.tilt)),
        normal: dir(Math.cos(LAPTOP.tilt) * lapS, Math.sin(LAPTOP.tilt), Math.cos(LAPTOP.tilt) * lapC),
        w: LAPTOP.w, h: LAPTOP.h, kind: 'screen',
      }
    case 'skills':
      return { center: v(...MAIN_MONITOR.pos), normal: v(0, 0, 1), w: MONITOR.w, h: MONITOR.h, kind: 'screen' }
    case 'experience':
      return {
        center: v(...SIDE_MONITOR.pos),
        normal: dir(Math.sin(SIDE_MONITOR.rot), 0, Math.cos(SIDE_MONITOR.rot)),
        w: MONITOR.w, h: MONITOR.h, kind: 'screen',
      }
    case 'contact':
      return { center: PHONE_LIFT.pos, normal: PHONE_LIFT.normal, w: PHONE.w - 0.005, h: PHONE.h - 0.005, kind: 'screen' }
    case 'resume':
      return { center: DOC_LIFT.pos, normal: DOC_LIFT.normal, w: DOC.w, h: DOC.h, kind: 'screen' }
    case 'education': {
      const p = bookPosition(indexOf(portfolio.education, item))
      return { center: p.add(v(-0.02, 0.0, 0.2)), normal: dir(-0.28, 0.12, 1), w: 0.44, h: 0.42, kind: 'panel' }
    }
    case 'certifications':
      return { center: certPosition(indexOf(portfolio.certifications, item)), normal: dir(0.12, -0.02, 1), w: CERT.w, h: CERT.h, kind: 'panel' }
    case 'about':
      return { center: FRAME.pos.clone(), normal: dir(0.16, 0.02, 1), w: 0.3, h: 0.34, kind: 'panel' }
    case 'github':
      return { center: v(1.28, 0.985, -1.7), normal: dir(0.62, 0.2, 0.9), w: 0.5, h: 0.52, kind: 'panel' }
    case 'terminal':
      return { center: v(-0.2, 0.765, -1.5), normal: dir(0.06, 0.92, 0.62), w: 0.38, h: 0.2, kind: 'panel' }
  }
}
