import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import { useStore } from '@/store/useStore'
import { HOTSPOTS } from '../hotspots'
import { hotspotNodes } from './hotspotNodes'

const v = new Vector3()

export function HotspotProjector() {
  useFrame(({ camera, size }) => {
    if (useStore.getState().focus) return
    for (const h of HOTSPOTS) {
      const el = hotspotNodes.get(h.id)
      if (!el) continue
      v.fromArray(h.at).project(camera)
      el.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * size.width).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * size.height).toFixed(1)}px,0)`
    }
  })
  return null
}
