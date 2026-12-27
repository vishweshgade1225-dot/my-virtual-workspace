import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, MeshBasicMaterial, SphereGeometry, TorusGeometry, Vector3, type Group, type Mesh } from 'three'
import { useStore } from '@/store/useStore'
import { blip } from '@/utils/sound'
import { mix, world } from '../animation/world'
import { M } from '../materials/M'
import { cyl, once, rbox, warp } from '../materials/geometry'
import { mats } from '../materials/materials'
import { Interactive } from './Interactive'

export const ROBOT_HOME = new Vector3(1.02, 0.86, 0.02)

/** The assistant: hovers by the desk, watches the cursor, blinks, and gets excited when you say hi. */
export function Robot() {
  const root = useRef<Group>(null)
  const head = useRef<Group>(null)
  const eyes = useRef<(Mesh | null)[]>([])
  const smiles = useRef<(Mesh | null)[]>([])
  const arms = useRef<(Group | null)[]>([])
  const joy = useRef(0)
  const blink = useRef({ next: 2, v: 0 })
  const talking = useStore((s) => s.assistant)
  const light = useMemo(() => new MeshBasicMaterial(), [])
  const ringM = useMemo(() => new MeshBasicMaterial({ transparent: true }), [])
  useEffect(() => { if (talking) joy.current = 1 }, [talking])
  useEffect(() => () => { light.dispose(); ringM.dispose() }, [light, ringM])

  useFrame(({ clock, camera }, dt) => {
    const g = root.current
    const h = head.current
    if (!g || !h) return
    const s = useStore.getState()
    const t = world.reduced ? 0 : clock.elapsedTime
    // steps out of the way while something else is in focus
    const away = s.focus ? 1 : 0
    const target = g.userData.away = MathUtils.damp(g.userData.away ?? 0, away, 3, dt)
    joy.current = MathUtils.damp(joy.current, talking ? 0.35 : 0, 1.3, dt)
    const j = joy.current
    g.visible = target < 0.98
    g.position.set(ROBOT_HOME.x + target * 1.2, ROBOT_HOME.y + Math.sin(t * 1.3) * 0.028 + Math.abs(Math.sin(t * 9)) * 0.05 * Math.max(0, j - 0.35) + target * 0.9, ROBOT_HOME.z + target * 0.6)
    g.scale.setScalar(1.2 * (1 - target * 0.9))
    const yaw = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z)
    g.rotation.y = MathUtils.damp(g.rotation.y, yaw * 0.85 + world.smooth.x * 0.25, 4, dt) + (j > 0.5 ? dt * 14 * (j - 0.5) : 0)
    h.rotation.y = MathUtils.damp(h.rotation.y, world.smooth.x * 0.55, 6, dt)
    h.rotation.x = MathUtils.damp(h.rotation.x, 0.12 - world.smooth.y * 0.32, 6, dt)
    h.rotation.z = Math.sin(t * 0.8) * 0.03 + (s.hovered === 'robot' ? 0.13 : 0)
    // expressions
    const b = blink.current
    if (t > b.next) { b.v = 1; b.next = t + 2.2 + Math.random() * 3.2 }
    b.v = MathUtils.damp(b.v, 0, 15, dt)
    const happy = j > 0.22 || s.hovered === 'robot'
    eyes.current.forEach((e) => { if (e) { e.visible = !happy; e.scale.y = Math.max(0.09, 1 - b.v); e.position.x = e.userData.x + world.smooth.x * 0.007; e.position.y = 0.006 + world.smooth.y * 0.006 } })
    smiles.current.forEach((e) => { if (e) e.visible = happy })
    arms.current.forEach((a, i) => { if (a) { const side = i ? 1 : -1; a.rotation.z = side * (0.35 + Math.sin(t * 1.3 + i) * 0.08) + (i === 1 && (happy || talking) ? 2.0 + Math.sin(t * 11) * 0.35 : 0) } })
    light.color.set('#7ec3ff').multiplyScalar(mix(2.4, 1.6))
    ringM.color.set('#8f7bff').multiplyScalar(mix(2.2, 1.2))
    ringM.opacity = 0.65 + 0.35 * Math.sin(t * 3)
  })

  const eye = once('eye', () => new SphereGeometry(0.0125, 18, 14).scale(0.82, 1.3, 0.35))
  const smile = once('smile', () => new TorusGeometry(0.0125, 0.0036, 8, 20, Math.PI))
  const shell = once('rhead', () => warp(new SphereGeometry(0.086, 44, 32), (x, y, z) => { const q = (v: number, r: number) => Math.sign(v) * Math.pow(Math.abs(v / 0.086), 0.72) * r; return [q(x, 0.09), q(y, 0.071), q(z, 0.074)] }))
  const face = once('rface', () => warp(new SphereGeometry(0.086, 44, 32), (x, y, z) => { const q = (v: number, r: number) => Math.sign(v) * Math.pow(Math.abs(v / 0.086), 0.66) * r; return [q(x, 0.071), q(y, 0.05), q(z, 0.03)] }))
  return (
    <group ref={root} position={ROBOT_HOME}>
      <Interactive id="robot" hit={[0.26, 0.34, 0.22]} hitAt={[0, -0.02, 0]}
        onActivate={() => { joy.current = 1.4; blip('open'); useStore.getState().set({ assistant: true }) }}>
        <group ref={head} position={[0, 0.045, 0]}>
          <M g={shell} m={mats.robot} />
          <M g={face} m={mats.robotFace} p={[0, 0, 0.051]} quiet />
          {[-0.027, 0.027].map((x, i) => (
            <group key={x}>
              <mesh ref={(m) => { eyes.current[i] = m; if (m) m.userData.x = x }} geometry={eye} material={light} position={[x, 0.006, 0.081]} />
              <mesh ref={(m) => { smiles.current[i] = m }} geometry={smile} material={light} position={[x, -0.001, 0.082]} visible={false} />
            </group>
          ))}
          <mesh geometry={once('rmouth', () => new TorusGeometry(0.0085, 0.0017, 8, 18, Math.PI))} material={light} position={[0, -0.019, 0.0815]} rotation={[0, 0, Math.PI]} />
          {[-1, 1].map((s) => <M key={s} g={once('rear', () => { const g = cyl(0.021, 0.025, 0.018, 24).clone(); g.rotateZ(Math.PI / 2); return g })} m={mats.ceramic} p={[s * 0.093, 0, 0]} />)}
          <M g={cyl(0.0022, 0.0022, 0.04, 8)} m={mats.brass} p={[0, 0.088, 0]} quiet />
          <mesh material={light} position={[0, 0.112, 0]}><sphereGeometry args={[0.0085, 16, 12]} /></mesh>
        </group>
        <M g={once('rbody', () => warp(new SphereGeometry(0.058, 36, 28), (x, y, z) => [x * (1 + y * 3), y * 1.06, z * (0.92 + y * 2.4)]))} m={mats.robot} p={[0, -0.085, 0]} />
        <M g={rbox(0.034, 0.02, 0.01, 0.005, 3)} m={mats.robotFace} p={[0, -0.075, 0.058]} r={[0.05, 0, 0]} quiet />
        <mesh geometry={rbox(0.018, 0.004, 0.004, 0.0015, 1)} material={light} position={[0, -0.075, 0.0625]} />
        {[-1, 1].map((s, i) => (
          <group key={s} ref={(g) => { arms.current[i] = g }} position={[s * 0.067, -0.058, 0]}>
            <M g={once('rarm', () => new SphereGeometry(0.0165, 20, 16).scale(0.85, 2, 0.9))} m={mats.robot} p={[0, -0.03, 0]} />
          </group>
        ))}
        <mesh geometry={once('rring', () => new TorusGeometry(0.031, 0.0035, 10, 40))} material={ringM} position={[0, -0.155, 0]} rotation={[Math.PI / 2, 0, 0]} />
      </Interactive>
    </group>
  )
}
