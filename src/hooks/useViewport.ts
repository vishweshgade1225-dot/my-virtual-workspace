import { useSyncExternalStore } from 'react'

const subscribe = (cb: () => void) => { window.addEventListener('resize', cb); return () => window.removeEventListener('resize', cb) }
/** Window size as a stable string, so components only re-render when it changes. */
export function useViewport() {
  const s = useSyncExternalStore(subscribe, () => `${window.innerWidth}x${window.innerHeight}`)
  const [w, h] = s.split('x').map(Number)
  return { w, h }
}
