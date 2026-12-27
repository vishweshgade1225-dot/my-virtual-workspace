import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import {
  CatmullRomCurve3, Color, DynamicDrawUsage, Euler, InstancedBufferAttribute, InstancedMesh, MathUtils, Matrix4, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, Quaternion, ShaderMaterial, TorusGeometry, TubeGeometry, Vector3, CanvasTexture, type Group,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useStore } from '@/store/useStore'
import { blip } from '@/utils/sound'
import { keyBus, mix, world } from '../animation/world'
import { DOC, DOC_LIFT, DOC_REST, LAPTOP, LAPTOP_HINGE, MAIN_MONITOR, MONITOR, PC, PHONE, PHONE_LIFT, PHONE_REST, SIDE_MONITOR } from '../layout'
import { M } from '../materials/M'
import { cyl, once, rbox } from '../materials/geometry'
import { mats } from '../materials/materials'
import { Interactive } from './Interactive'
import { drawPhone, drawProjects, drawSkills, drawTimeline, useScreen } from './screens'
import { drawResume } from './paper'

const open = (id: Parameters<ReturnType<typeof useStore.getState>['open']>[0]) => () => { useStore.getState().open(id); blip('open') }

const plane = (w: number, h: number) => once(`pl${w}|${h}`, () => new PlaneGeometry(w, h))

function useScreenMaterial(texture: CanvasTexture, night = 1.15, day = 0.95) {
  const m = useMemo(() => new MeshBasicMaterial({ map: texture }), [texture])
  useEffect(() => () => m.dispose(), [m])
  useFrame(() => { m.color.setScalar(mix(night, day)) })
  return m
}

/* ── Monitors ─────────────────────────────────────────────────────────── */
export function MonitorBody({ pos, rot }: { pos: readonly [number, number, number]; rot: number }) {
  const { w, h } = MONITOR
  return (
    <group position={[...pos]} rotation={[0, rot, 0]}>
      <M g={rbox(w + 0.012, h + 0.012, 0.014, 0.006, 3)} m={mats.darkPlastic} p={[0, 0, -0.0085]} />
      <M g={rbox(w * 0.62, h * 0.6, 0.035, 0.016, 3)} m={mats.softPlastic} p={[0, 0, -0.03]} />
      <M g={rbox(0.05, 0.31, 0.022, 0.009, 3)} m={mats.darkAlu} p={[0, -0.245, -0.072]} />
      <M g={rbox(0.09, 0.09, 0.03, 0.01, 3)} m={mats.darkAlu} p={[0, -0.03, -0.058]} />
      <M g={rbox(0.25, 0.012, 0.18, 0.006, 3)} m={mats.darkAlu} p={[0, -0.401, -0.02]} />
      <M g={rbox(w * 0.94, 0.003, 0.003, 0.001, 1)} m={mats.blackMetal} p={[0, -h / 2 - 0.004, 0]} quiet />
    </group>
  )
}

export function Monitors() {
  const a = useScreenMaterial(useScreen(1024, 576, 12, drawSkills), 1.2)
  const b = useScreenMaterial(useScreen(896, 504, 6, drawTimeline), 1.2)
  const { w, h } = MONITOR
  return (
    <>
      <Interactive id="skills" position={[...MAIN_MONITOR.pos]} hit={[w + 0.03, h + 0.04, 0.06]} onActivate={open('skills')}>
        <mesh geometry={plane(w - 0.008, h - 0.008)} material={a} position={[0, 0, 0.0005]} />
        <M g={rbox(w + 0.012, h + 0.012, 0.012, 0.006, 3)} m={mats.darkPlastic} p={[0, 0, -0.0075]} quiet />
      </Interactive>
      <Interactive id="experience" position={[...SIDE_MONITOR.pos]} rotation={[0, SIDE_MONITOR.rot, 0]} hit={[w + 0.03, h + 0.04, 0.06]} onActivate={open('experience')}>
        <mesh geometry={plane(w - 0.008, h - 0.008)} material={b} position={[0, 0, 0.0005]} />
        <M g={rbox(w + 0.012, h + 0.012, 0.012, 0.006, 3)} m={mats.darkPlastic} p={[0, 0, -0.0075]} quiet />
      </Interactive>
    </>
  )
}

/* ── Laptop ───────────────────────────────────────────────────────────── */
function keysGeometry(rows: number, cols: number, pitch: number, size: number, height: number) {
  const parts = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const wide = r === rows - 1 && c > 3 && c < 9
      if (wide && c !== 6) continue
      const g = rbox(wide ? pitch * 4.8 + size - pitch * 0 : size, height, size, 0.0012, 1).clone()
      g.translate((c - (cols - 1) / 2) * pitch, 0, (r - (rows - 1) / 2) * pitch)
      parts.push(g)
    }
  return mergeGeometries(parts)!
}

export function Laptop() {
  const screen = useScreenMaterial(useScreen(800, 500, 4, drawProjects), 1.15)
  const { w, h, tilt } = LAPTOP
  return (
    <Interactive id="projects" position={[...LAPTOP.pos]} rotation={[0, LAPTOP.rot, 0]} hit={[0.36, 0.26, 0.3]} hitAt={[0, 0.12, -0.03]} onActivate={open('projects')}>
      <M g={rbox(0.33, 0.012, 0.232, 0.005, 3)} m={mats.aluminium} p={[0, 0.009, 0]} />
      <M g={once('lapkeys', () => keysGeometry(5, 13, 0.0212, 0.0178, 0.002))} m={mats.rubber} p={[0, 0.0158, -0.038]} quiet />
      <M g={rbox(0.12, 0.001, 0.074, 0.0004, 1)} m={mats.darkAlu} p={[0, 0.0154, 0.066]} quiet />
      <M g={once('laphinge', () => { const g = cyl(0.0055, 0.0055, 0.25, 12).clone(); g.rotateZ(Math.PI / 2); return g })} m={mats.darkAlu} p={[0, LAPTOP_HINGE.y, LAPTOP_HINGE.z]} quiet />
      <group position={[0, LAPTOP_HINGE.y, LAPTOP_HINGE.z]} rotation={[-tilt, 0, 0]}>
        <M g={rbox(0.33, 0.216, 0.006, 0.0028, 3)} m={mats.aluminium} p={[0, LAPTOP_HINGE.screenMid, -0.0042]} />
        <M g={rbox(0.324, 0.21, 0.001, 0.0004, 1)} m={mats.robotFace} p={[0, LAPTOP_HINGE.screenMid, -0.0009]} quiet />
        <mesh geometry={plane(w, h)} material={screen} position={[0, LAPTOP_HINGE.screenMid, 0]} />
      </group>
    </Interactive>
  )
}

/* ── Mechanical keyboard ──────────────────────────────────────────────── */
type Key = { label: string; x: number; z: number; w: number }
const U = 0.0191
const ROWS: [string, number][][] = [
  [['Esc', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['Back', 2], ['Del', 1]],
  [['Tab', 1.5], ...[...'QWERTYUIOP[]'].map((c): [string, number] => [c, 1]), ['\\', 1.5], ['Pg', 1]],
  [['Caps', 1.75], ...[...'ASDFGHJKL;’'].map((c): [string, number] => [c, 1]), ['Enter', 2.25], ['Pg', 1]],
  [['Shift', 2.25], ...[...'ZXCVBNM,./'].map((c): [string, number] => [c, 1]), ['Shift', 1.75], ['↑', 1], ['End', 1]],
  [['Ctrl', 1.25], ['Win', 1.25], ['Alt', 1.25], ['VG', 6.25], ['Fn', 1], ['Ctrl', 1], ['Mn', 1], ['←', 1], ['↓', 1], ['→', 1]],
]
const KEYS: Key[] = ROWS.flatMap((row, r) => {
  let x = 0
  return row.map(([label, w]) => {
    const k = { label, x: (x + w / 2 - 8) * U, z: (r - 2) * U, w }
    x += w
    return k
  })
})
const keyIndex = (key: string) => {
  const map: Record<string, string> = { ' ': 'VG', Backspace: 'Back', Escape: 'Esc', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', "'": '’', Delete: 'Del', Control: 'Ctrl', Meta: 'Win' }
  const k = map[key] ?? (key.length === 1 ? key.toUpperCase() : key)
  return KEYS.findIndex((x) => x.label === k)
}

function legendTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  KEYS.forEach((k, i) => {
    g.font = `650 ${k.label.length > 1 ? (k.label.length > 3 ? 32 : 38) : 58}px "Hanken Grotesk Variable", sans-serif`
    g.fillText(k.label, (i % 9) * 113 + 56, Math.floor(i / 9) * 113 + 58)
  })
  const t = new CanvasTexture(c)
  t.anisotropy = 8
  return t
}

const HSV = /* glsl */ `vec3 hue(float h){return .5+.5*cos(6.2831*(h+vec3(0.,.33,.67)));}
vec3 rgbWave(vec2 p,float t){ float w=.5+.5*sin(p.x*9.-t*1.1+p.y*7.); vec3 a=vec3(.22,.45,1.),b=vec3(.62,.36,1.),c=vec3(1.,.42,.3);
  vec3 k=mix(a,b,w); return mix(k,c,smoothstep(.72,1.,.5+.5*sin(p.x*4.+t*.55)));}`

export function Keyboard() {
  const press = useRef(new Float32Array(KEYS.length))
  const caps = useMemo(() => {
    const m = new InstancedMesh(rbox(1, 1, 1, 0.12, 2).clone(), new MeshStandardMaterial({ color: '#ffffff', roughness: 0.62 }), KEYS.length)
    m.instanceMatrix.setUsage(DynamicDrawUsage)
    const col = new Color()
    KEYS.forEach((k, i) => m.setColorAt(i, col.set(k.label === 'Esc' ? '#e58a3c' : k.label === 'Enter' ? '#6f5bd0' : k.label.length > 1 && k.label !== 'VG' ? '#2a3047' : '#171a26')))
    m.raycast = () => {}
    m.castShadow = false
    m.receiveShadow = true
    return m
  }, [])
  const legends = useMemo(() => {
    const g = new PlaneGeometry(0.0125, 0.0125)
    g.rotateX(-Math.PI / 2)
    g.setAttribute('aCell', new InstancedBufferAttribute(new Float32Array(KEYS.flatMap((_, i) => [(i % 9) * 113, Math.floor(i / 9) * 113])), 2))
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { map: { value: legendTexture() }, uTime: { value: 0 }, uGlow: { value: 1 } },
      vertexShader: `attribute vec2 aCell; varying vec2 vUv; varying vec2 vW; void main(){ vUv=(aCell+vec2(uv.x,1.-uv.y)*113.)/1024.; vUv.y=1.-vUv.y; vec4 p=instanceMatrix*vec4(position,1.); vW=p.xz; gl_Position=projectionMatrix*modelViewMatrix*p; }`,
      fragmentShader: `uniform sampler2D map; uniform float uTime,uGlow; varying vec2 vUv,vW; ${HSV} void main(){ float a=texture2D(map,vUv).a; gl_FragColor=vec4(mix(vec3(.85),rgbWave(vW*3.,uTime)*1.5+.25,uGlow),a);
      #include <colorspace_fragment>
      }`,
    })
    const m = new InstancedMesh(g, mat, KEYS.length)
    m.instanceMatrix.setUsage(DynamicDrawUsage)
    m.raycast = () => {}
    m.frustumCulled = false
    return m
  }, [])
  const glow = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uPower: { value: 1 }, uHit: { value: new Vector3(0, 0, -10) } },
        vertexShader: `varying vec2 vW; void main(){ vW=vec2(position.x,-position.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `uniform float uTime,uPower; uniform vec3 uHit; varying vec2 vW; ${HSV} void main(){ float d=length(vW-uHit.xy); float age=uTime-uHit.z; float ring=exp(-pow((d-age*.22)*70.,2.))*exp(-age*2.6);
        vec3 c=rgbWave(vW*3.,uTime)*uPower+vec3(1.,.8,.5)*ring*4.; gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }`,
      }),
    [],
  )
  useEffect(() => keyBus.on((key) => {
    const i = keyIndex(key)
    const k = i < 0 ? Math.floor(Math.random() * 40) + 15 : i
    press.current[k] = 1
    ;(glow.uniforms.uHit.value as Vector3).set(KEYS[k].x, KEYS[k].z, glow.uniforms.uTime.value)
  }), [glow])

  const tmp = useMemo(() => ({ m: new Matrix4(), p: new Vector3(), s: new Vector3(), q: new Quaternion(), first: true }), [])
  useFrame((_, dt) => {
    const t = (glow.uniforms.uTime.value += world.reduced ? 0 : dt)
    legends.material.uniforms.uTime.value = t
    legends.material.uniforms.uGlow.value = mix(1, 0.35)
    glow.uniforms.uPower.value = mix(1.9, 0.7)
    let moving = tmp.first
    for (const v of press.current) if (v > 0.001) moving = true
    if (!moving) return
    tmp.first = false
    KEYS.forEach((k, i) => {
      press.current[i] = MathUtils.damp(press.current[i], 0, 13, dt)
      const y = 0.0195 - press.current[i] * 0.0042
      caps.setMatrixAt(i, tmp.m.compose(tmp.p.set(k.x, y, k.z), tmp.q, tmp.s.set(k.w * U - 0.0022, 0.0085, U - 0.0022)))
      legends.setMatrixAt(i, tmp.m.compose(tmp.p.set(k.x, y + 0.0045, k.z), tmp.q, tmp.s.setScalar(1)))
    })
    caps.instanceMatrix.needsUpdate = true
    legends.instanceMatrix.needsUpdate = true
  })
  useEffect(() => () => { glow.dispose(); (legends.material as ShaderMaterial).dispose() }, [glow, legends])

  return (
    <Interactive id="terminal" position={[-0.2, 0.756, -1.5]} rotation={[0.045, 0, 0]} hit={[0.33, 0.045, 0.13]} hitAt={[0, 0.02, 0]} onActivate={open('terminal')}>
      <M g={rbox(0.325, 0.014, 0.116, 0.005, 3)} m={mats.darkAlu} p={[0, 0.006, 0]} />
      <mesh geometry={plane(0.312, 0.102)} material={glow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0134, 0]} />
      <primitive object={caps} />
      <primitive object={legends} />
      <M g={once('kbcable', () => new TubeGeometry(new CatmullRomCurve3([new Vector3(-0.1, 0.008, -0.055), new Vector3(-0.1, 0.006, -0.12), new Vector3(-0.05, 0.004, -0.2), new Vector3(-0.08, 0.002, -0.4)]), 30, 0.0024, 8))} m={mats.pillowAccent} quiet />
    </Interactive>
  )
}

export function Mouse() {
  const body = once('mouse', () => {
    const g = rbox(0.06, 0.034, 0.112, 0.016, 8).clone()
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
      p.setXYZ(i, x * (1 - Math.abs(z) * 1.6 + (z > 0 ? 0.05 : 0)), y > -0.012 ? y * (1.05 - (z - 0.012) ** 2 * 170) + 0.002 : y, z)
    }
    g.computeVertexNormals()
    return g
  })
  return (
    <group position={[0.12, 0.771, -1.49]} rotation={[0, -0.12, 0]}>
      <M g={body} m={mats.softPlastic} />
      <M g={once('wheel', () => { const g = cyl(0.008, 0.008, 0.006, 20).clone(); g.rotateZ(Math.PI / 2); return g })} m={mats.brass} p={[0, 0.013, -0.028]} quiet />
    </group>
  )
}

/* ── Desktop PC ───────────────────────────────────────────────────────── */
function fanGeometry() {
  const blades = []
  for (let i = 0; i < 9; i++) {
    const g = new PlaneGeometry(0.0235, 0.034, 4, 6)
    const p = g.attributes.position
    for (let j = 0; j < p.count; j++) {
      const y = p.getY(j)
      const x = p.getX(j)
      p.setXYZ(j, x * (0.75 + (y + 0.017) * 13) + (y + 0.017) * 0.3, y, x * 0.62 + x * x * 7)
    }
    g.computeVertexNormals()
    g.translate(0, 0.0325, 0)
    g.rotateZ((i / 9) * Math.PI * 2)
    blades.push(g)
  }
  const hub = cyl(0.0175, 0.0175, 0.012, 24).clone()
  hub.rotateX(Math.PI / 2)
  blades.push(hub)
  return mergeGeometries(blades.map((b) => { const g = b.index ? b.toNonIndexed() : b; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g }))!
}

export function DesktopPC() {
  const { w, h, d } = PC
  const fans = useRef<(Group | null)[]>([])
  const speed = useRef(6)
  const led = useMemo(() => Array.from({ length: 5 }, () => new MeshBasicMaterial({ color: '#fff' })), [])
  const blade = useMemo(() => new MeshStandardMaterial({ color: '#aab4e8', roughness: 0.35, transparent: true, opacity: 0.72, side: 2, emissive: '#3b4cc0', emissiveIntensity: 0.5 }), [])
  const col = useMemo(() => new Color(), [])
  useFrame(({ clock }, dt) => {
    const s = useStore.getState()
    const want = s.hovered === 'github' || s.focus === 'github' ? 26 : 9
    speed.current = MathUtils.damp(speed.current, want, 1.6, dt)
    if (!world.reduced) fans.current.forEach((f, i) => { if (f) f.rotation.z -= dt * speed.current * (1 + i * 0.03) })
    const t = world.reduced ? 1 : clock.elapsedTime
    led.forEach((m, i) => {
      const k = 0.5 + 0.5 * Math.sin(t * 0.7 - i * 0.75)
      m.color.lerpColors(col.set('#3f78ff'), _violet, k).multiplyScalar(mix(2.5, 1.2))
    })
    blade.emissive.copy(led[1].color).multiplyScalar(0.2)
  })
  const ring = once('fanring', () => new TorusGeometry(0.0545, 0.0032, 10, 48))
  const Fan = ({ p, r, i }: { p: [number, number, number]; r?: [number, number, number]; i: number }) => (
    <group position={p} rotation={r}>
      <M g={once('fanframe', () => new TorusGeometry(0.0575, 0.0045, 8, 40))} m={mats.darkPlastic} quiet />
      <mesh geometry={ring} material={led[i % 5]} position={[0, 0, 0.004]} />
      <group ref={(g) => { fans.current[i] = g }}><mesh geometry={once('fan', fanGeometry)} material={blade} /></group>
    </group>
  )
  return (
    <Interactive id="github" position={[...PC.pos]} rotation={[0, 0.0, 0]} hit={[w + 0.03, h + 0.03, d + 0.03]} hitAt={[0, h / 2, 0]} onActivate={open('github')}>
      <group position={[0, 0.012, 0]}>
        {/* case: top, bottom, back, left wall, front frame; right side is glass */}
        <M g={rbox(w, 0.012, d, 0.005, 3)} m={mats.blackMetal} p={[0, h - 0.018, 0]} />
        <M g={rbox(w, 0.012, d, 0.005, 3)} m={mats.blackMetal} p={[0, 0.006, 0]} />
        <M g={rbox(0.008, h - 0.02, d, 0.003)} m={mats.blackMetal} p={[-w / 2 + 0.004, h / 2 - 0.006, 0]} />
        <M g={rbox(w, h - 0.02, 0.008, 0.003)} m={mats.blackMetal} p={[0, h / 2 - 0.006, -d / 2 + 0.004]} />
        <M g={rbox(0.03, h - 0.02, 0.012, 0.004)} m={mats.blackMetal} p={[-w / 2 + 0.02, h / 2 - 0.006, d / 2 - 0.006]} />
        <M g={rbox(0.03, h - 0.02, 0.012, 0.004)} m={mats.blackMetal} p={[w / 2 - 0.02, h / 2 - 0.006, d / 2 - 0.006]} />
        {[-1, 1].map((s) => [-1, 1].map((z) => <M key={`${s}${z}`} g={rbox(0.03, 0.012, 0.05, 0.004)} m={mats.rubber} p={[s * 0.08, -0.006, z * 0.17]} quiet />))}
        <M g={cyl(0.006, 0.006, 0.003, 16)} m={mats.aluminium} p={[0.07, h - 0.0105, d / 2 - 0.03]} quiet />
        {/* fans: three in front, one at the back */}
        {[0.075, 0.2, 0.325].map((y, i) => <Fan key={y} i={i} p={[0, y + 0.014, d / 2 - 0.016]} />)}
        <Fan i={3} p={[0.0, 0.33, -d / 2 + 0.022]} />
        {/* inside */}
        <M g={rbox(0.006, 0.3, 0.27, 0.002, 1)} m={mats.pcb} p={[-w / 2 + 0.02, 0.255, -0.06]} />
        <M g={rbox(w - 0.03, 0.085, d - 0.05, 0.004)} m={mats.softPlastic} p={[-0.004, 0.056, -0.012]} />
        <M g={rbox(0.115, 0.046, 0.26, 0.008, 3)} m={mats.darkAlu} p={[-0.022, 0.19, -0.055]} />
        <mesh geometry={rbox(0.003, 0.008, 0.2, 0.001, 1)} material={led[2]} position={[0.0372, 0.19, -0.05]} />
        {/* memory sticks */}
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[-0.062, 0.33, 0.0 + i * 0.014]}>
            <M g={rbox(0.04, 0.1, 0.006, 0.001, 1)} m={mats.blackMetal} quiet />
            <mesh geometry={rbox(0.005, 0.1, 0.0065, 0.001, 1)} material={led[(i + 1) % 5]} position={[0.021, 0, 0]} />
          </group>
        ))}
        {/* liquid cooler */}
        <M g={once('pump', () => { const g = cyl(0.033, 0.036, 0.045, 32).clone(); g.rotateZ(-Math.PI / 2); return g })} m={mats.blackMetal} p={[-0.058, 0.325, -0.09]} />
        <mesh geometry={once('pumpring', () => new TorusGeometry(0.026, 0.0028, 10, 40))} material={led[4]} position={[-0.034, 0.325, -0.09]} rotation={[0, Math.PI / 2, 0]} />
        {[-0.012, 0.012].map((o, i) => (
          <M key={o} g={once(`tube${i}`, () => new TubeGeometry(new CatmullRomCurve3([new Vector3(-0.045, 0.325 + o, -0.07), new Vector3(0.012 + i * 0.012, 0.345 + o, -0.03), new Vector3(0.012 + i * 0.014, 0.41, 0.04), new Vector3(-0.02, 0.43, 0.09)]), 30, 0.0062, 10))} m={mats.rubber} />
        ))}
        <M g={rbox(0.12, 0.026, 0.3, 0.003)} m={mats.softPlastic} p={[-0.01, h - 0.043, -0.01]} />
        <M g={rbox(0.003, h - 0.026, d - 0.02, 0.001, 1)} m={mats.pcGlass} p={[w / 2 - 0.002, h / 2 - 0.005, 0]} quiet />
      </group>
    </Interactive>
  )
}
const _violet = new Color('#a35cff')

/* ── Phone and résumé: they rise to meet you ──────────────────────────── */
function useLift(active: boolean, rest: { pos: Vector3; rot: readonly [number, number, number] }, lift: { pos: Vector3; normal: Vector3 }) {
  const ref = useRef<Group>(null)
  const k = useRef({ v: 0 })
  const q = useMemo(() => {
    const g = new Matrix4().lookAt(lift.normal, new Vector3(), new Vector3(0, 1, 0))
    return { a: new Quaternion().setFromEuler(new Euler(...rest.rot)), b: new Quaternion().setFromRotationMatrix(g) }
  }, [rest, lift])
  useEffect(() => {
    const tw = gsap.to(k.current, { v: active ? 1 : 0, duration: world.reduced ? 0.01 : active ? 1.25 : 0.95, ease: active ? 'power3.inOut' : 'power2.inOut' })
    return () => void tw.kill()
  }, [active])
  useFrame(() => {
    const g = ref.current
    if (!g) return
    const v = k.current.v
    g.position.lerpVectors(rest.pos, lift.pos, v)
    g.position.y += Math.sin(v * Math.PI) * 0.07
    g.quaternion.slerpQuaternions(q.a, q.b, v)
  })
  return ref
}

export function Phone() {
  const active = useStore((s) => s.focus === 'contact')
  const ref = useLift(active, PHONE_REST, PHONE_LIFT)
  const screen = useScreenMaterial(useScreen(300, 634, 0.5, drawPhone), 1.05, 1)
  const { w, h } = PHONE
  return (
    <>
      <M g={cyl(0.052, 0.054, 0.007, 40)} m={mats.white} p={[PHONE_REST.pos.x, 0.755, PHONE_REST.pos.z]} />
      <group ref={ref} position={PHONE_REST.pos}>
        <Interactive id="contact" hit={[w + 0.035, h + 0.03, 0.05]} onActivate={open('contact')}>
          <M g={once('phone', () => rbox(w, h, 0.0082, 0.004, 4).clone())} m={mats.darkAlu} p={[0, 0, -0.0043]} />
          <M g={rbox(w - 0.003, h - 0.003, 0.0006, 0.0003, 1)} m={mats.robotFace} quiet />
          <mesh geometry={plane(w - 0.006, h - 0.006)} material={screen} position={[0, 0, 0.0006]} />
        </Interactive>
      </group>
    </>
  )
}

export function ResumeDoc() {
  const active = useStore((s) => s.focus === 'resume')
  const ref = useLift(active, DOC_REST, DOC_LIFT)
  const page = useMemo(() => new MeshStandardMaterial({ map: drawResume(), roughness: 0.94 }), [])
  useEffect(() => () => { page.map?.dispose(); page.dispose() }, [page])
  return (
    <>
      <M g={rbox(DOC.w + 0.03, 0.006, DOC.h + 0.025, 0.003, 2)} m={mats.leather} p={[DOC_REST.pos.x, 0.753, DOC_REST.pos.z]} r={[0, DOC_REST.rot[2], 0]} />
      <group ref={ref} position={DOC_REST.pos}>
        <Interactive id="resume" hit={[DOC.w + 0.02, DOC.h + 0.02, 0.04]} hitAt={[0, 0, 0.01]} onActivate={open('resume')}>
          <M g={rbox(DOC.w, DOC.h, 0.0012, 0.0004, 1)} m={mats.paper} p={[0, 0, 0.0028]} />
          <mesh geometry={plane(DOC.w - 0.001, DOC.h - 0.001)} material={page} position={[0, 0, 0.0037]} receiveShadow />
        </Interactive>
      </group>
    </>
  )
}
