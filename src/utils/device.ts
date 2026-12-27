import type { Quality } from '@/store/useStore'

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Creates and immediately releases a context, so it never counts against the browser's limit. */
function probe() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    if (!gl) return { webgl: false, gpu: '' }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '')
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return { webgl: true, gpu }
  } catch {
    return { webgl: false, gpu: '' }
  }
}

let cached: { webgl: boolean; gpu: string } | null = null
export const deviceInfo = () => (cached ??= probe())

/** A starting guess. PerformanceMonitor then adjusts it to the real frame rate. */
export function initialQuality(): Quality {
  const forced = new URLSearchParams(location.search).get('quality')
  if (forced === 'low' || forced === 'medium' || forced === 'high') return forced
  const { gpu } = deviceInfo()
  const touch = window.matchMedia('(pointer: coarse)').matches
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'low'
  if (touch) return mem <= 4 ? 'low' : 'medium'
  if (mem <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4) return 'medium'
  // integrated graphics: everything Intel except Arc A/B desktop cards, and AMD parts without a card number
  if (/intel/i.test(gpu) && !/arc.*\b[ab]\d{3}/i.test(gpu)) return 'medium'
  if (/radeon(\(tm\))? (graphics|\d{3}m)|vega/i.test(gpu)) return 'medium'
  return 'high'
}
