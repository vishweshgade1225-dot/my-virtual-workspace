import { useMemo } from 'react'
import { InstancedMesh, Matrix4, PlaneGeometry } from 'three'
import { MeshReflectorMaterial } from '@react-three/drei'
import { useStore } from '@/store/useStore'
import { DESK, ROOM, WINDOW } from '../layout'
import { M } from '../materials/M'
import { boxUV, cyl, once, rbox } from '../materials/geometry'
import { mats } from '../materials/materials'

const { x0, x1, z0, z1, h, wall } = ROOM
const W = x1 - x0
const D = z1 - z0

/** Walnut acoustic slats behind the desk. One instanced draw call. */
function Slats() {
  const mesh = useMemo(() => {
    const n = 78
    const bottom = 0.1
    const top = h - 0.12
    const g = rbox(0.027, top - bottom, 0.024, 0.004, 1, 'y')
    const m = new InstancedMesh(g, mats.walnut, n)
    const t = new Matrix4()
    for (let i = 0; i < n; i++) m.setMatrixAt(i, t.makeTranslation(-1.6 + (i * 3.2) / (n - 1), (top + bottom) / 2, z0 + 0.013))
    m.castShadow = true
    m.receiveShadow = true
    m.raycast = () => {}
    m.renderOrder = 1
    return m
  }, [])
  return <primitive object={mesh} dispose={null} />
}

function Floor() {
  const high = useStore((s) => s.quality === 'high')
  const g = once('floor', () => new PlaneGeometry(W, D))
  return (
    <mesh geometry={g} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, (z0 + z1) / 2]} receiveShadow renderOrder={2} dispose={null}>
      {high ? (
        <MeshReflectorMaterial
          map={mats.floor.map} normalMap={mats.floor.normalMap} roughnessMap={mats.floor.roughnessMap}
          normalScale={mats.floor.normalScale} color="#a98f7c" roughness={0.78} metalness={0}
          resolution={512} blur={[260, 90]} mixBlur={1} mixStrength={1.6} mirror={0.35} depthScale={0.9} minDepthThreshold={0.4} maxDepthThreshold={1.4}
        />
      ) : (
        <primitive object={mats.floor} attach="material" />
      )}
    </mesh>
  )
}

export function Shell() {
  const wz0 = WINDOW.z - WINDOW.w / 2
  const wz1 = WINDOW.z + WINDOW.w / 2
  const wy0 = WINDOW.y - WINDOW.h / 2
  const wy1 = WINDOW.y + WINDOW.h / 2
  const lx = x0 - wall / 2
  const side = (za: number, zb: number, ya: number, yb: number, key: string) => (
    <M key={key} g={once(`w${key}`, () => boxUV(rbox(wall, yb - ya, zb - za, 0.002, 1).clone()))} m={mats.wallWarm} p={[lx, (ya + yb) / 2, (za + zb) / 2]} />
  )
  return (
    <>
      {/* structure */}
      <M g={rbox(W + wall * 2, 0.16, D + wall * 2, 0.03)} m={mats.walnutDark} p={[-wall / 2 + 0.06, -0.081, (z0 + z1) / 2 - 0.0]} />
      <M g={rbox(W + wall * 2, h, wall, 0.002, 1)} m={mats.wall} p={[-wall / 2 + 0.06, h / 2, z0 - wall / 2]} />
      {side(z0, wz0, 0, h, 'a')}
      {side(wz1, z1, 0, h, 'b')}
      {side(wz0, wz1, 0, wy0, 'c')}
      {side(wz0, wz1, wy1, h, 'd')}
      {/* top caps: read as clean cut walls from above */}
      <M g={rbox(W + wall * 2 + 0.02, 0.03, wall + 0.02, 0.008)} m={mats.trim} p={[-wall / 2 + 0.06, h + 0.012, z0 - wall / 2]} />
      <M g={rbox(wall + 0.02, 0.03, D + 0.02, 0.008)} m={mats.trim} p={[lx, h + 0.012, (z0 + z1) / 2]} />
      {/* skirting */}
      <M g={rbox(W, 0.09, 0.018, 0.005)} m={mats.trim} p={[0, 0.045, z0 + 0.009]} />
      <M g={rbox(0.018, 0.09, D, 0.005)} m={mats.trim} p={[x0 + 0.009, 0.045, (z0 + z1) / 2]} />
      {/* ceiling cove that hides the warm LED line */}
      <M g={rbox(W, 0.1, 0.3, 0.012)} m={mats.trim} p={[0, h - 0.05, z0 + 0.15]} />
      <M g={rbox(0.2, 0.1, D - 0.3, 0.012)} m={mats.trim} p={[x0 + 0.1, h - 0.05, (z0 + z1) / 2 + 0.15]} />
      {/* recessed spot housings above the desk */}
      {[-1.1, 0, 1.1].map((x) => (
        <M key={x} g={cyl(0.045, 0.045, 0.02, 24)} m={mats.brass} p={[x, h - 0.105, z0 + 0.2]} quiet />
      ))}
    </>
  )
}

export function ShellDynamic() {
  return (
    <>
      <Floor />
      <Slats />
    </>
  )
}

export function Desk() {
  const { x, z, w, d, y } = DESK
  const leg = (lx: number) => (
    <group position={[lx, 0, 0]}>
      <M g={rbox(0.045, 0.03, d - 0.1, 0.006)} m={mats.blackMetal} p={[0, 0.015, 0]} />
      <M g={rbox(0.045, 0.03, d - 0.12, 0.006)} m={mats.blackMetal} p={[0, y - 0.055, 0]} />
      <M g={rbox(0.045, y - 0.07, 0.045, 0.006)} m={mats.blackMetal} p={[0, (y - 0.06) / 2, -d / 2 + 0.1]} />
      <M g={rbox(0.045, y - 0.07, 0.045, 0.006)} m={mats.blackMetal} p={[0, (y - 0.06) / 2, d / 2 - 0.1]} />
    </group>
  )
  return (
    <group position={[x, 0, z]}>
      <M g={rbox(w, 0.04, d, 0.012, 3)} m={mats.walnut} p={[0, y - 0.02, 0]} />
      {leg(-w / 2 + 0.14)}
      {leg(w / 2 - 0.62)}
      {/* drawer pedestal */}
      <group position={[w / 2 - 0.3, 0, 0]}>
        <M g={rbox(0.5, y - 0.1, d - 0.12, 0.01)} m={mats.walnutDark} p={[0, (y - 0.04) / 2 + 0.03, -0.01]} />
        {[0.56, 0.375, 0.19].map((dy, i) => (
          <group key={dy} position={[0, dy, d / 2 - 0.063]}>
            <M g={rbox(0.47, 0.172, 0.02, 0.006, 2)} m={mats.walnut} />
            <M g={rbox(0.12, 0.009, 0.014, 0.004)} m={mats.brass} p={[0, 0.045 - i * 0.0, 0.016]} />
          </group>
        ))}
        <M g={rbox(0.44, 0.05, d - 0.2, 0.004)} m={mats.blackMetal} p={[0, 0.03, -0.01]} />
      </group>
      {/* cable tray and cables, because real desks have them */}
      <M g={rbox(1.5, 0.05, 0.12, 0.008)} m={mats.blackMetal} p={[-0.3, y - 0.09, -d / 2 + 0.14]} />
      {/* desk mat */}
      <M g={rbox(0.98, 0.004, 0.36, 0.002, 1)} m={mats.felt} p={[-0.12, y + 0.002, 0.2]} quiet />
    </group>
  )
}
