import { useCallback, useRef, type ReactNode } from 'react'
import type { ThreeElements, ThreeEvent } from '@react-three/fiber'
import type { Group, Object3D } from 'three'
import { useStore, type HoverId } from '@/store/useStore'
import { blip } from '@/utils/sound'

/** Lets the outline effect find the object behind an id. */
export const registry = new Map<string, Object3D>()
if (import.meta.env.DEV) Object.assign(window, { __registry: registry })

type Props = Omit<ThreeElements['group'], 'id'> & {
  id: HoverId
  /** Registry key when one id has several objects (each certificate, each book). */
  part?: string
  /** Invisible hit box: size and centre. Generous, so small things are easy to tap. */
  hit: [number, number, number]
  hitAt?: [number, number, number]
  onActivate: () => void
  children: ReactNode
}

export function Interactive({ id, part, hit, hitAt = [0, 0, 0], onActivate, children, ...rest }: Props) {
  const ref = useRef<Group>(null)
  const setRef = useCallback((g: Group | null) => {
    ref.current = g
    const key = part ? `${id}:${part}` : id
    if (g) registry.set(key, g)
    else registry.delete(key)
  }, [id, part])

  const over = (e: ThreeEvent<PointerEvent>) => {
    const s = useStore.getState()
    if (s.focus || !s.entered || e.pointerType === 'touch') return
    e.stopPropagation()
    if (s.hovered !== id) blip('hover')
    s.set({ hovered: id })
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    const s = useStore.getState()
    if (s.hovered === id) s.set({ hovered: null })
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    const s = useStore.getState()
    if (!s.entered || e.delta > 6) return // a drag, not a click
    if (s.focus && s.focus !== id) return
    e.stopPropagation()
    document.body.style.cursor = ''
    onActivate()
  }

  return (
    <group {...rest}>
      <group ref={setRef}>{children}</group>
      <mesh position={hitAt} visible={false} onPointerOver={over} onPointerOut={out} onClick={click}>
        <boxGeometry args={hit} />
      </mesh>
    </group>
  )
}
