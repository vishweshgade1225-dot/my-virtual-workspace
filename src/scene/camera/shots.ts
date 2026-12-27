import { Vector3 } from 'three'
import type { FocusId } from '@/store/useStore'
import { anchorFor } from '../layout'

export interface Pose { pos: Vector3; target: Vector3; fov: number }
export interface Rect { x: number; y: number; w: number; h: number }

export const FOCUS_FOV = 30
export const MOBILE_MAX = 860
export const SHEET_TOP = 0.32

export const isCompact = (vw: number) => vw < MOBILE_MAX
export const panelWidth = (vw: number) => Math.round(Math.min(600, Math.max(400, vw * 0.42)))

/** The part of the viewport where the focused object should sit. */
function stage(kind: 'screen' | 'panel', vw: number, vh: number): Rect {
  if (isCompact(vw)) return { x: 20, y: 64, w: vw - 40, h: Math.max(90, vh * SHEET_TOP - 76) }
  if (kind === 'screen') return { x: 28, y: 76, w: vw - 56, h: vh - 76 - 28 }
  const pw = panelWidth(vw)
  return { x: 32, y: 88, w: vw - pw - 88, h: vh - 88 - 60 }
}

/**
 * Places the camera square-on to an object so it exactly fills its stage.
 * For screens this makes the object a plain rectangle in pixels, so real HTML
 * can sit on it at native resolution: crisp text, normal clicks, no 3D CSS.
 */
export function shotFor(id: FocusId, item: string | null, vw: number, vh: number): { pose: Pose; rect: Rect; kind: 'screen' | 'panel' } {
  const a = anchorFor(id, item)
  const s = stage(a.kind, vw, vh)
  const f = vh / 2 / Math.tan((FOCUS_FOV * Math.PI) / 360)
  const slack = a.kind === 'panel' && !isCompact(vw) ? 1.22 : 1
  const d = Math.max((a.w * f) / s.w, (a.h * f) / s.h) * slack
  const n = a.normal
  const right = new Vector3().crossVectors(new Vector3(0, 1, 0), n).normalize()
  const up = new Vector3().crossVectors(n, right)
  const cx = s.x + s.w / 2 - vw / 2
  const cy = s.y + s.h / 2 - vh / 2
  const pos = a.center.clone().addScaledVector(n, d).addScaledVector(right, (-cx * d) / f).addScaledVector(up, (cy * d) / f)
  const w = (a.w * f) / d
  const h = (a.h * f) / d
  return {
    pose: { pos, target: pos.clone().sub(n), fov: FOCUS_FOV },
    rect: { x: s.x + (s.w - w) / 2, y: s.y + (s.h - h) / 2, w, h },
    kind: a.kind,
  }
}
