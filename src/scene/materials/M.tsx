import type { ThreeElements } from '@react-three/fiber'
import type { BufferGeometry, Material } from 'three'

type Vec = [number, number, number]
type Props = Omit<ThreeElements['mesh'], 'geometry' | 'material'> & {
  g: BufferGeometry
  m: Material
  p?: Vec
  r?: Vec
  /** Skip shadow casting for tiny or hidden parts. */
  quiet?: boolean
}

/** A mesh in one line. Geometry and material are shared singletons, so R3F must not dispose them. */
export const M = ({ g, m, p, r, quiet, ...rest }: Props) => (
  <mesh geometry={g} material={m} position={p} rotation={r} castShadow={!quiet} receiveShadow dispose={null} {...rest} />
)
