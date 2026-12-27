import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Color, Object3D, type AmbientLight, type DirectionalLight, type HemisphereLight, type PointLight, type RectAreaLight, type SpotLight } from 'three'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import './cheapPoints'
import { useStore } from '@/store/useStore'
import { mix, world } from '../animation/world'
import { ROOM, WINDOW } from '../layout'
import { LAMP_HEAD } from '../objects/Decor'

RectAreaLightUniformsLib.init()

const target = (x: number, y: number, z: number) => {
  const o = new Object3D()
  o.position.set(x, y, z)
  o.updateMatrixWorld()
  return o
}

/**
 * Every light has a night and a day value and blends between them on `world.day`.
 * Two lights cast shadows: the sky through the window, and the desk lamp.
 */
export function Lighting() {
  const quality = useStore((s) => s.quality)
  const { scene, gl } = useThree()
  const hemi = useRef<HemisphereLight>(null)
  const amb = useRef<AmbientLight>(null)
  const sky = useRef<DirectionalLight>(null)
  const fill = useRef<DirectionalLight>(null)
  const lamp = useRef<SpotLight>(null)
  const lampBounce = useRef<PointLight>(null)
  const strip = useRef<PointLight>(null)
  const strip2 = useRef<PointLight>(null)
  const pc = useRef<PointLight>(null)
  const floor = useRef<PointLight>(null)
  const win = useRef<RectAreaLight>(null)
  const mon = useRef<RectAreaLight>(null)
  const cove = useRef<RectAreaLight>(null)
  const winP = useRef<PointLight>(null)
  const monP = useRef<PointLight>(null)
  const coveP = useRef<PointLight>(null)
  const t = useMemo(() => ({ sky: target(0.3, 0, -0.1), fill: target(0, 0.6, -0.6), lamp: target(-0.92, 0.75, -1.5) }), [])
  const c = useMemo(() => ({ a: new Color(), b: new Color() }), [])
  const blend = (l: { color: Color } | null, night: string, day: string) => l?.color.lerpColors(c.a.set(night), c.b.set(day), world.day)

  const size = quality === 'high' ? 2048 : 1024
  useEffect(() => {
    // Shadows only change when something moves, so refresh them at a fraction of the frame rate.
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    return () => { gl.shadowMap.autoUpdate = true }
  }, [gl, quality])

  const tick = useRef(0)
  useFrame(({ clock }) => {
    const s = useStore.getState()
    const moving = s.focus === 'contact' || s.focus === 'resume' || s.focus === 'education' || (world.day > 0.001 && world.day < 0.999)
    if (++tick.current % (moving ? 2 : 14) === 0) gl.shadowMap.needsUpdate = true

    const n = 1 - world.day
    const time = world.reduced ? 0 : clock.elapsedTime
    scene.environmentIntensity = mix(0.3, 0.62)
    if (hemi.current) { hemi.current.intensity = mix(0.72, 1.15); blend(hemi.current, '#7d80b4', '#dbe7ff'); hemi.current.groundColor.lerpColors(c.a.set('#2a1c22'), c.b.set('#a58a72'), world.day) }
    if (amb.current) amb.current.intensity = mix(0.1, 0.22)
    if (sky.current) { sky.current.intensity = mix(1.5, 4); blend(sky.current, '#8ea6ff', '#ffe3ba') }
    if (fill.current) { fill.current.intensity = mix(0.85, 1.05); blend(fill.current, '#a89bd0', '#fff1e0') }
    if (lamp.current) lamp.current.intensity = world.lamp * 9
    if (lampBounce.current) lampBounce.current.intensity = world.lamp * 0.62
    if (strip.current) { strip.current.intensity = n * 2.5; strip.current.color.set('#5c84ff').lerp(c.a.set('#8f62ff'), 0.5 + 0.5 * Math.sin(time * 0.25)) }
    if (strip2.current) { strip2.current.intensity = n * 2.1; strip2.current.color.set('#a25eff').lerp(c.a.set('#5c84ff'), 0.5 + 0.5 * Math.sin(time * 0.25 + 1.3)) }
    if (pc.current) { pc.current.intensity = mix(0.75, 0.15); pc.current.color.set('#5a7dff').lerp(c.a.set('#a35cff'), 0.5 + 0.5 * Math.sin(time * 0.7)) }
    if (floor.current) floor.current.intensity = n * 6.2
    if (win.current) { win.current.intensity = mix(2.2, 5); blend(win.current, '#6f8dff', '#fff4e2') }
    if (mon.current) mon.current.intensity = mix(2.6, 0.8)
    if (cove.current) cove.current.intensity = mix(3.4, 0.4)
    if (winP.current) { winP.current.intensity = mix(1.5, 4); blend(winP.current, '#6f8dff', '#fff4e2') }
    if (monP.current) monP.current.intensity = mix(0.3, 0.08)
    if (coveP.current) coveP.current.intensity = mix(1.5, 0.2)
  })

  return (
    <>
      <hemisphereLight ref={hemi} />
      <ambientLight ref={amb} color="#a9b2e8" />
      {/* moon or sun, through the window */}
      <primitive object={t.sky} />
      <directionalLight ref={sky} target={t.sky} position={[-5.2, 4.3, 0.7]} castShadow shadow-mapSize={[size, size]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-3.6, 3.6, 3.4, -3.4, 0.5, 13]} />
      </directionalLight>
      {/* unseen ceiling: stops sunlight spilling over the open top of the wall */}
      <mesh position={[0, ROOM.h + 0.02, 0.1]} castShadow raycast={() => {}}>
        <boxGeometry args={[ROOM.x1 - ROOM.x0 + 0.3, 0.02, ROOM.z1 - ROOM.z0 + 0.3]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
      <primitive object={t.fill} />
      <directionalLight ref={fill} target={t.fill} position={[4, 5, 6]} />
      {/* desk lamp */}
      <primitive object={t.lamp} />
      <spotLight ref={lamp} target={t.lamp} position={LAMP_HEAD} color="#ffb163" angle={0.92} penumbra={0.75} distance={3.4} decay={1.8}
        castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.012} shadow-camera-near={0.09} />
      <pointLight ref={lampBounce} position={[-1.02, 1.0, -1.55]} color="#ff9d4d" distance={2.4} decay={2} />
      {/* LED strips behind the desk */}
      <pointLight ref={strip} position={[-0.75, 0.98, ROOM.z0 + 0.14]} distance={2.6} decay={1.7} />
      <pointLight ref={strip2} position={[1.0, 1.05, ROOM.z0 + 0.14]} distance={2.6} decay={1.7} />
      <pointLight ref={pc} position={[1.5, 1.02, -1.55]} distance={1.4} decay={2} />
      <pointLight ref={floor} position={[2.2, 1.46, -0.9]} color="#ffa65c" distance={4.4} decay={1.9} />
      {quality === 'high' ? (
        <>
          <rectAreaLight ref={win} position={[ROOM.x0 + 0.02, WINDOW.y, WINDOW.z]} width={WINDOW.w} height={WINDOW.h} rotation={[0, -Math.PI / 2, 0]} />
          <rectAreaLight ref={mon} position={[0.12, 1.16, -1.83]} width={1.3} height={0.36} color="#8fb0ff" rotation={[0, Math.PI, 0]} />
          <rectAreaLight ref={cove} position={[0, ROOM.h - 0.12, ROOM.z0 + 0.22]} width={4.8} height={0.1} color="#ffb070" rotation={[-Math.PI / 2 - 0.25, 0, 0]} />
        </>
      ) : (
        <>
          {/* the same three area lights, approximated */}
          <pointLight ref={winP} position={[ROOM.x0 + 0.3, WINDOW.y, WINDOW.z]} distance={5} decay={1.4} />
          <pointLight ref={monP} position={[0.12, 1.2, -1.45]} color="#8fb0ff" distance={2} decay={2} />
          <pointLight ref={coveP} position={[-0.2, ROOM.h - 0.15, ROOM.z0 + 0.4]} color="#ffb070" distance={3.6} decay={1.5} />
        </>
      )}
      <Environment frames={1} resolution={quality === 'high' ? 256 : 128}>
        <color attach="background" args={['#0a0c16']} />
        <Lightformer form="rect" intensity={2.4} color="#7f9bff" position={[-5, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#ffc489" position={[4.5, 3.4, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[3, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#c9ceff" position={[0, 6, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[7, 5, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#ffffff" position={[1.5, 2.6, 6]} scale={1.6} />
        <Lightformer form="rect" intensity={0.8} color="#8a6cff" position={[0, 1, -6]} scale={[8, 2, 1]} />
      </Environment>
    </>
  )
}
