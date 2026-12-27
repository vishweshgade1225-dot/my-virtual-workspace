import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { BufferAttribute, Matrix4, Mesh, type BufferGeometry, type Group, type Material } from 'three'
import { mats } from './materials'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Everything inside that never moves is baked into one mesh per material.
 * Write the furniture as readable parts, render it as a handful of draw calls.
 */
export function StaticBatch({ children }: { children: ReactNode }) {
  const source = useRef<Group>(null)
  const output = useRef<Group>(null)

  useLayoutEffect(() => {
    const src = source.current!
    const out = output.current!
    src.updateWorldMatrix(true, true)
    const inverse = new Matrix4().copy(src.matrixWorld).invert()
    const buckets = new Map<string, { material: Material; cast: boolean; parts: BufferGeometry[] }>()

    src.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh || Array.isArray(mesh.material)) return
      const g = mesh.geometry.clone()
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
      g.morphAttributes = {}
      g.clearGroups()
      const count = g.attributes.position.count
      if (!g.attributes.uv) g.setAttribute('uv', new BufferAttribute(new Float32Array(count * 2), 2))
      if (!g.index) g.setIndex([...Array(count).keys()])
      const matrix = new Matrix4().multiplyMatrices(inverse, mesh.matrixWorld)
      g.applyMatrix4(matrix)
      if (matrix.determinant() < 0) {
        const ix = g.index!.array
        for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]
      }
      const key = `${mesh.material.uuid}|${mesh.castShadow}`
      if (!buckets.has(key)) buckets.set(key, { material: mesh.material, cast: mesh.castShadow, parts: [] })
      buckets.get(key)!.parts.push(g)
    })

    // Walls sit behind everything: drawn last, hidden pixels are skipped instead of shaded.
    const late = new Set<Material>([mats.wall, mats.wallWarm, mats.rug])
    const made: Mesh[] = []
    for (const { material, cast, parts } of buckets.values()) {
      const merged = mergeGeometries(parts, false)
      parts.forEach((p) => p.dispose())
      if (!merged) continue
      const mesh = new Mesh(merged, material)
      mesh.castShadow = cast
      mesh.receiveShadow = true
      if (late.has(material)) mesh.renderOrder = 1
      mesh.raycast = () => {}
      out.add(mesh)
      made.push(mesh)
    }
    src.visible = false
    return () => {
      src.visible = true
      for (const m of made) {
        out.remove(m)
        m.geometry.dispose()
      }
    }
  }, [])

  return (
    <>
      <group ref={source}>{children}</group>
      <group ref={output} />
    </>
  )
}
