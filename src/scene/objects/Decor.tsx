import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, DoubleSide, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Points, ShaderMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, TubeGeometry, Vector3, type Group, type Object3D,
} from 'three'
import { portfolio } from '@/data/portfolio'
import { useStore } from '@/store/useStore'
import { sipCoffee } from '@/utils/actions'
import { blip } from '@/utils/sound'
import { mix, world } from '../animation/world'
import { CERT, FRAME, ROOM, SHELF, WINDOW, certPosition } from '../layout'
import { M } from '../materials/M'
import { cyl, lathe, once, rbox, rng, warp } from '../materials/geometry'
import { mats } from '../materials/materials'
import { Interactive } from './Interactive'
import { drawArt, drawCertificate, drawPortrait } from './paper'
import { drawClock, useScreen } from './screens'

type V3 = [number, number, number]
export const MODELS = ['potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'Camera_01', 'rubber_duck_toy', 'Ukulele_01', 'round_spectacles', 'ceramic_vase_01', 'wicker_basket_01']
const path = (n: string) => `/models/${n}.glb`
MODELS.forEach((m) => useGLTF.preload(path(m), false, true))

function useModel(name: string, tweak?: (m: MeshStandardMaterial) => void) {
  const { scene } = useGLTF(path(name), false, true)
  return useMemo(() => {
    const s = scene.clone(true)
    s.traverse((o: Object3D) => {
      const m = o as Mesh
      if (!m.isMesh) return
      m.castShadow = m.receiveShadow = true
      m.raycast = () => {}
      tweak?.(m.material as MeshStandardMaterial)
    })
    return s
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene])
}
const Model = ({ name, p, r, s = 1 }: { name: string; p: V3; r?: V3; s?: number }) => (
  <primitive object={useModel(name)} position={p} rotation={r} scale={s} dispose={null} />
)

/** A plant whose leaves drift as if the window were slightly open. */
function Plant({ name, p, r, s = 1, sway = 0.012, seed = 0 }: { name: string; p: V3; r?: V3; s?: number; sway?: number; seed?: number }) {
  const obj = useModel(name, (m) => { if (m.transparent) { m.transparent = false; m.alphaTest = 0.5 } })
  const leaves = useMemo(() => {
    let l: Object3D | undefined
    obj.traverse((o) => { if (/leaves/.test(o.name)) l = o })
    return l ? { o: l, x: l.rotation.x, z: l.rotation.z } : null
  }, [obj])
  useFrame(({ clock }) => {
    if (!leaves || world.reduced) return
    const t = clock.elapsedTime * 0.8 + seed
    leaves.o.rotation.x = leaves.x + Math.sin(t) * sway + Math.sin(t * 2.3) * sway * 0.35
    leaves.o.rotation.z = leaves.z + Math.cos(t * 0.8) * sway
  })
  return <primitive object={obj} position={p} rotation={r} scale={s} dispose={null} />
}

export function Models() {
  return (
    <>
      <Plant name="potted_plant_02" p={[-2.1, 0.0, 1.92]} r={[0, 0.7, 0]} s={0.98} seed={1} />
      <Plant name="potted_plant_01" p={[-2.12, 0, -1.72]} r={[0, 1.2, 0]} s={1.02} sway={0.009} seed={3} />
      <Model name="potted_plant_04" p={[0.28, 1.737, ROOM.z0 + 0.13]} r={[0, 0.5, 0]} s={0.72} />
      <Model name="potted_plant_04" p={[SHELF.x + 0.24, SHELF.levels[4], SHELF.z]} r={[0, 2, 0]} s={0.9} />
      <Model name="Camera_01" p={[SHELF.x + 0.27, SHELF.levels[1], SHELF.z + 0.02]} r={[0, -0.2, 0]} s={1.15} />
      <Model name="ceramic_vase_01" p={[SHELF.x - 0.3, SHELF.levels[2], SHELF.z]} s={0.82} />
      <Model name="round_spectacles" p={[0.42, 1.76, ROOM.z0 + 0.17]} r={[0, -0.4, 0]} s={0.85} />
      <Model name="Ukulele_01" p={[1.63, 0.02, -1.42]} r={[-0.16, -0.22, 0.05]} s={1.45} />
      <Model name="wicker_basket_01" p={[-1.13, 0, 1.62]} r={[0, 0.3, 0]} s={1.12} />
      {/* yarn, for the cat */}
      <M g={once('yarn', () => new SphereGeometry(0.078, 28, 20))} m={mats.knit} p={[-1.2, 0.1, 1.6]} r={[0.4, 0, 0.6]} />
      <M g={once('yarn', () => new SphereGeometry(0.078, 28, 20))} m={mats.pillowAccent} p={[-1.06, 0.1, 1.67]} r={[1, 0.4, 0]} />
      <M g={once('yarn', () => new SphereGeometry(0.078, 28, 20))} m={mats.duvet} p={[-1.09, 0.115, 1.54]} r={[0, 1, 0.3]} />
    </>
  )
}

/** Rubber duck debugging, taken literally. */
export function Duck() {
  const ref = useRef<Group>(null)
  const hop = useRef(0)
  useFrame((_, dt) => {
    hop.current = MathUtils.damp(hop.current, 0, 5, dt)
    const g = ref.current
    if (g) { g.position.y = Math.abs(Math.sin(hop.current * 9)) * 0.05 * hop.current; g.scale.y = 1 - hop.current * 0.16; g.rotation.y = hop.current * 3 }
  })
  return (
    <Interactive id="duck" position={[-0.6, 0.752, -1.52]} rotation={[0, 0.6, 0]} hit={[0.09, 0.11, 0.1]} hitAt={[0, 0.05, 0]}
      onActivate={() => { hop.current = 1; blip('squeak'); useStore.getState().notify('Quack. Explain your bug to me, line by line.') }}>
      <group ref={ref}><Model name="rubber_duck_toy" p={[0, 0, 0]} s={0.33} /></group>
    </Interactive>
  )
}

/* ── Desk lamp: the day/night switch ──────────────────────────────────── */
export const LAMP_HEAD = new Vector3(-1.1, 1.245, -1.72)
export function DeskLamp() {
  const bulb = useMemo(() => new MeshBasicMaterial(), [])
  const inner = useMemo(() => new MeshStandardMaterial({ color: '#fff3df', roughness: 0.6, side: DoubleSide, emissive: '#ffb060' }), [])
  const cone = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { k: { value: 1 } },
    vertexShader: 'varying float h; varying vec3 n,v; void main(){h=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform float k;varying float h;varying vec3 n,v;void main(){float f=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(vec3(1.,.66,.34)*pow(h,1.8)*f*.13*k,1.);}',
  }), [])
  useFrame(() => {
    bulb.color.set('#ffd9a0').multiplyScalar(0.25 + world.lamp * 3.2)
    inner.emissiveIntensity = world.lamp * 1.5
    cone.uniforms.k.value = world.lamp
  })
  const A = new Vector3(-1.34, 0.775, -1.93)
  const B = new Vector3(-1.41, 1.09, -1.96)
  const E = new Vector3(-1.17, 1.34, -1.79)
  const rod = (a: Vector3, b: Vector3, key: string, r = 0.0062) => <M g={once(key, () => new TubeGeometry(new CatmullRomCurve3([a, b]), 1, r, 12))} m={mats.brass} />
  const off = new Vector3(0.014, 0, -0.014)
  const joint = (p: Vector3) => <M g={once('joint', () => { const g = cyl(0.014, 0.014, 0.042, 20).clone(); g.rotateX(Math.PI / 2); g.rotateY(0.75); return g })} m={mats.blackMetal} p={p.toArray()} />
  return (
    <Interactive id="lamp" hit={[0.42, 0.66, 0.36]} hitAt={[-1.27, 1.08, -1.84]}
      onActivate={() => { const s = useStore.getState(); s.toggleTheme(); blip('lamp') }}>
      <M g={lathe([[0, 0], [0.082, 0], [0.086, 0.005], [0.084, 0.013], [0.03, 0.019], [0.013, 0.026], [0.011, 0.04]])} m={mats.blackMetal} p={[A.x, 0.75, A.z]} />
      {rod(A, B, 'l1')}{rod(A.clone().add(off), B.clone().add(off), 'l2')}
      {rod(B, E, 'l3')}{rod(B.clone().add(off), E.clone().add(off), 'l4')}
      {joint(A)}{joint(B)}{joint(E)}
      <group position={LAMP_HEAD} rotation={[0.3, 0, 0.42]}>
        <M g={lathe([[0.012, 0.115], [0.02, 0.112], [0.024, 0.078], [0.036, 0.062], [0.066, 0.018], [0.082, -0.028], [0.084, -0.03]], 48)} m={mats.ceramic} />
        <mesh geometry={lathe([[0.0, 0.06], [0.03, 0.058], [0.062, 0.016], [0.08, -0.028]], 48)} material={inner} />
        <mesh material={bulb} position={[0, 0.005, 0]}><sphereGeometry args={[0.024, 20, 14]} /></mesh>
        <mesh material={cone} position={[0, -0.255, 0]} renderOrder={3}><cylinderGeometry args={[0.08, 0.29, 0.45, 40, 1, true]} /></mesh>
      </group>
    </Interactive>
  )
}

/* ── Coffee ───────────────────────────────────────────────────────────── */
export function Mug() {
  const steam = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 }, warm: { value: new Color('#ffe2c2') } },
    vertexShader: `varying vec2 u; uniform float t; void main(){ u=uv; vec3 p=position; float a=uv.y*uv.y; p.x+=sin(uv.y*7.-t*1.5)*.012*a+sin(t*.6)*.008*a; 
      vec4 c=modelViewMatrix*vec4(0.,p.y,0.,1.); c.x+=p.x*(1.+uv.y*.7); gl_Position=projectionMatrix*c; }`,
    fragmentShader: `varying vec2 u; uniform float t,k; uniform vec3 warm; float h(vec2 p){p=fract(p*vec2(123.3,456.2));p+=dot(p,p+45.3);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec2 p=vec2(u.x*3.2+sin(u.y*5.+t)*.3,u.y*3.-t*.75); float s=n(p)*.6+n(p*2.1+3.)*.4; float m=smoothstep(.36,.82,s); m*=smoothstep(0.,.32,u.x)*smoothstep(1.,.68,u.x)*smoothstep(0.,.14,u.y)*smoothstep(1.,.35,u.y); gl_FragColor=vec4(warm,m*.34*k);
      #include <colorspace_fragment>
      }`,
  }), [])
  useFrame((_, dt) => {
    world.steam = MathUtils.damp(world.steam, 1, 0.7, dt)
    if (!world.reduced) steam.uniforms.t.value += dt * (0.75 + world.steam * 0.25)
    steam.uniforms.k.value = world.steam * mix(1, 0.75)
  })
  return (
    <Interactive id="coffee" position={[0.52, 0.752, -1.47]} rotation={[0, -0.7, 0]} hit={[0.13, 0.13, 0.11]} hitAt={[0.012, 0.055, 0]}
      onActivate={() => { sipCoffee(); blip('open') }}>
      <M g={cyl(0.058, 0.055, 0.006, 40)} m={mats.leather} p={[0, 0.003, 0]} />
      <group position={[0, 0.006, 0]}>
        <M g={lathe([[0, 0], [0.032, 0], [0.036, 0.004], [0.041, 0.03], [0.0425, 0.088], [0.042, 0.092], [0.0395, 0.092], [0.0385, 0.088], [0.0375, 0.03], [0.033, 0.009], [0, 0.007]], 48)} m={mats.ceramic} />
        <M g={once('handle', () => new TubeGeometry(new CatmullRomCurve3([new Vector3(0.038, 0.077, 0), new Vector3(0.062, 0.078, 0), new Vector3(0.071, 0.052, 0), new Vector3(0.06, 0.026, 0), new Vector3(0.037, 0.022, 0)]), 36, 0.0052, 12))} m={mats.ceramic} />
        <M g={cyl(0.038, 0.038, 0.001, 40)} m={mats.coffee} p={[0, 0.079, 0]} quiet />
      </group>
      <mesh material={steam} position={[0, 0.195, 0]} renderOrder={5} raycast={() => {}} frustumCulled={false}><planeGeometry args={[0.085, 0.22, 6, 24]} /></mesh>
    </Interactive>
  )
}

/* ── Headphones on a walnut stand ─────────────────────────────────────── */
export function Headphones() {
  const band = once('band', () => new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (i / 16); return new Vector3(Math.cos(a) * 0.083, Math.sin(a) * 0.092, 0) })), 48, 0.0065, 12))
  const pad = once('bandpad', () => warp(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (0.18 + (i / 12) * 0.64); return new Vector3(Math.cos(a) * 0.077, Math.sin(a) * 0.085, 0) })), 40, 0.009, 12), (x, y, z) => [x, y, z * 1.9]))
  return (
    <group position={[0.99, 0.75, -1.9]} rotation={[0, 0.35, 0]}>
      <M g={cyl(0.062, 0.065, 0.014, 40)} m={mats.walnutDark} p={[0, 0.007, 0]} />
      <M g={cyl(0.0085, 0.0085, 0.265, 16)} m={mats.brass} p={[0, 0.145, 0]} />
      <M g={rbox(0.075, 0.017, 0.034, 0.008, 3)} m={mats.walnut} p={[0, 0.279, 0]} />
      <group position={[0, 0.2, 0]}>
        <M g={band} m={mats.darkAlu} />
        <M g={pad} m={mats.cushion} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.079, -0.022, 0]} rotation={[0, 0, s * -0.1]}>
            <M g={rbox(0.007, 0.05, 0.012, 0.003)} m={mats.darkAlu} p={[s * 0.004, 0.03, 0]} />
            <M g={once('cup', () => { const g = lathe([[0, 0.02], [0.024, 0.0195], [0.035, 0.014], [0.0385, 0.004], [0.038, -0.006], [0, -0.006]]).clone(); g.rotateZ(-Math.PI / 2); return g })} m={mats.softPlastic} r={[0, s > 0 ? 0 : Math.PI, 0]} />
            <M g={once('cupring', () => { const g = new TorusGeometry(0.0265, 0.0016, 8, 40); g.rotateY(Math.PI / 2); return g })} m={mats.brass} p={[s * 0.0185, 0, 0]} quiet />
            <M g={once('ear', () => { const g = new TorusGeometry(0.0265, 0.0115, 14, 36); g.rotateY(Math.PI / 2); return g })} m={mats.cushion} p={[s * -0.012, 0, 0]} />
          </group>
        ))}
      </group>
    </group>
  )
}

/* ── Clock: real local time ───────────────────────────────────────────── */
export function DigitalClock() {
  const t = useScreen(322, 132, 2, drawClock)
  const m = useMemo(() => new MeshBasicMaterial({ map: t }), [t])
  useFrame(() => { m.color.setScalar(mix(1.7, 1.1)) })
  return (
    <group position={[-0.24, 1.737, ROOM.z0 + 0.14]} rotation={[0, 0.12, 0]}>
      <M g={rbox(0.25, 0.108, 0.062, 0.014, 4)} m={mats.oak} p={[0, 0.054, 0]} />
      <M g={rbox(0.226, 0.086, 0.004, 0.002, 2)} m={mats.robotFace} p={[0, 0.054, 0.0305]} quiet />
      <mesh material={m} position={[0, 0.054, 0.0331]}><planeGeometry args={[0.206, 0.0844]} /></mesh>
    </group>
  )
}

/* ── Frames ───────────────────────────────────────────────────────────── */
function usePicture(src: string, fallback: () => ReturnType<typeof drawPortrait>) {
  const m = useMemo(() => new MeshStandardMaterial({ map: fallback(), roughness: 0.8 }), []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!src) return
    let alive = true
    new TextureLoader().loadAsync(src).then((t) => {
      if (!alive) return t.dispose()
      t.colorSpace = SRGBColorSpace
      t.anisotropy = 8
      m.map?.dispose()
      m.map = t
      m.needsUpdate = true
    }).catch(() => console.warn(`Image not found: ${src}. Showing the illustrated placeholder instead.`))
    return () => { alive = false }
  }, [src, m])
  return m
}

const FramePart = ({ w, h, t = 0.018, material, mat = 0.028, picture }: { w: number; h: number; t?: number; material: MeshStandardMaterial; mat?: number; picture: MeshStandardMaterial }) => (
  <>
    <M g={rbox(w, t, 0.022, 0.004)} m={material} p={[0, h / 2 - t / 2, 0]} />
    <M g={rbox(w, t, 0.022, 0.004)} m={material} p={[0, -h / 2 + t / 2, 0]} />
    <M g={rbox(t, h - t * 1.6, 0.022, 0.004, 2, 'y')} m={material} p={[-w / 2 + t / 2, 0, 0]} />
    <M g={rbox(t, h - t * 1.6, 0.022, 0.004, 2, 'y')} m={material} p={[w / 2 - t / 2, 0, 0]} />
    <M g={rbox(w - t, h - t, 0.005, 0.001, 1)} m={mats.paper} p={[0, 0, -0.004]} />
    <mesh material={picture} position={[0, 0, -0.0009]} receiveShadow><planeGeometry args={[w - 2 * t - mat, h - 2 * t - mat]} /></mesh>
    <mesh material={mats.glass} position={[0, 0, 0.006]} raycast={() => {}}><planeGeometry args={[w - 2 * t, h - 2 * t]} /></mesh>
  </>
)

export function PhotoFrame() {
  const pic = usePicture(portfolio.profileImage, drawPortrait)
  return (
    <Interactive id="about" position={FRAME.pos} rotation={[-0.09, 0.12, 0]} hit={[FRAME.w + 0.04, FRAME.h + 0.04, 0.07]} onActivate={() => { useStore.getState().open('about'); blip('open') }}>
      <FramePart w={FRAME.w} h={FRAME.h} t={0.014} material={mats.brass} mat={0.02} picture={pic} />
      <M g={rbox(0.05, 0.19, 0.005, 0.002)} m={mats.darkPlastic} p={[0, -0.03, -0.034]} r={[-0.3, 0, 0]} />
    </Interactive>
  )
}

function CertificateFrame({ i }: { i: number }) {
  const c = portfolio.certifications[i]
  const pic = usePicture(c.image, () => drawCertificate(c, i))
  return (
    <Interactive id="certifications" part={c.id} position={certPosition(i)} hit={[CERT.w + 0.03, CERT.h + 0.03, 0.06]} onActivate={() => { useStore.getState().open('certifications', c.id); blip('open') }}>
      <FramePart w={CERT.w} h={CERT.h} t={0.013} material={mats.blackMetal} picture={pic} mat={0.012} />
    </Interactive>
  )
}
export const Certificates = () => <>{portfolio.certifications.slice(0, 5).map((c, i) => <CertificateFrame key={c.id} i={i} />)}</>

export function Artwork() {
  const [a, b] = useMemo(() => [0, 1].map((k) => new MeshStandardMaterial({ map: drawArt(k as 0 | 1), roughness: 0.85 })), [])
  return (
    <>
      <group position={[-2.1, 1.92, ROOM.z0 + 0.018]}><FramePart w={0.6} h={0.8} t={0.02} material={mats.oak} mat={0.08} picture={a} /></group>
      <group position={[ROOM.x0 + 0.018, 1.68, 1.72]} rotation={[0, Math.PI / 2, 0]}><FramePart w={0.62} h={0.84} t={0.02} material={mats.brass} mat={0.0} picture={b} /></group>
    </>
  )
}

/* ── LED lines and fairy lights ───────────────────────────────────────── */
export function LightLines() {
  const m = useMemo(() => ({ blue: new MeshBasicMaterial(), violet: new MeshBasicMaterial(), warm: new MeshBasicMaterial(), bulb: new MeshBasicMaterial(), shade: new MeshStandardMaterial({ color: '#f3e3c8', roughness: 0.9, side: DoubleSide, emissive: '#ffa858', transparent: true, opacity: 0.96 }) }), [])
  const col = useMemo(() => new Color(), [])
  useFrame(({ clock }) => {
    const n = 1 - world.day
    const t = world.reduced ? 0 : clock.elapsedTime
    m.blue.color.set('#4d86ff').lerp(col.set('#9a6bff'), 0.5 + 0.5 * Math.sin(t * 0.25)).multiplyScalar(0.25 + n * 2.6)
    m.violet.color.set('#a062ff').lerp(col.set('#5a86ff'), 0.5 + 0.5 * Math.sin(t * 0.25 + 1.3)).multiplyScalar(0.25 + n * 2.6)
    m.warm.color.set('#ffb878').multiplyScalar(0.4 + n * 1.9)
    m.bulb.color.set('#ffcf90').multiplyScalar(0.5 + n * 3)
    m.shade.emissiveIntensity = 0.08 + n * 1.15
  })
  const fairy = useMemo(() => {
    const curve = new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new Vector3(ROOM.x0 + 0.1, WINDOW.y + WINDOW.h / 2 + 0.2 - (i % 2 ? 0.07 : 0), WINDOW.z - 1.3 + (i * 2.6) / 12)))
    const pts = curve.getSpacedPoints(30)
    const inst = new InstancedMesh(new SphereGeometry(0.0085, 10, 8), m.bulb, pts.length)
    pts.forEach((p, i) => inst.setMatrixAt(i, new Matrix4().makeTranslation(p.x, p.y - 0.012, p.z)))
    inst.raycast = () => {}
    return { inst, wire: new TubeGeometry(curve, 90, 0.0016, 5) }
  }, [m])
  const unmirrored = (g: Group | null) => g?.traverse((o) => o.layers.set(1))
  return (
    <group ref={unmirrored}>
      <mesh geometry={rbox(2.84, 0.008, 0.008, 0.003, 1)} material={m.blue} position={[0, 0.722, ROOM.z0 + 0.05]} />
      <mesh geometry={rbox(0.01, 2.55, 0.01, 0.004, 1)} material={m.violet} position={[-1.63, 1.5, ROOM.z0 + 0.016]} />
      <mesh geometry={rbox(0.01, 2.55, 0.01, 0.004, 1)} material={m.blue} position={[1.625, 1.5, ROOM.z0 + 0.016]} />
      <mesh geometry={rbox(1.36, 0.005, 0.008, 0.002, 1)} material={m.warm} position={[-0.25, 1.702, ROOM.z0 + 0.2]} />
      <mesh geometry={rbox(4.9, 0.008, 0.012, 0.003, 1)} material={m.warm} position={[0, ROOM.h - 0.104, ROOM.z0 + 0.27]} />
      {[1, 2, 3, 4].map((i) => <mesh key={i} geometry={rbox(SHELF.w - 0.08, 0.004, 0.006, 0.002, 1)} material={m.warm} position={[SHELF.x, SHELF.levels[i] - 0.027, SHELF.z + SHELF.d / 2 - 0.022]} />)}
      <mesh geometry={rbox(SHELF.w - 0.08, 0.004, 0.006, 0.002, 1)} material={m.warm} position={[SHELF.x, SHELF.h - 0.03, SHELF.z + SHELF.d / 2 - 0.022]} />
      {[-1.1, 0, 1.1].map((x) => <mesh key={x} geometry={cyl(0.032, 0.032, 0.004, 20)} material={m.bulb} position={[x, ROOM.h - 0.116, ROOM.z0 + 0.2]} />)}
      <primitive object={fairy.inst} />
      <mesh geometry={fairy.wire} material={mats.blackMetal} />
      {/* floor lamp shade */}
      <mesh geometry={lathe([[0.1, 0.13], [0.165, -0.13]], 48)} material={m.shade} position={[2.28, 1.5, -0.95]} castShadow={false} />
      <mesh material={m.bulb} position={[2.28, 1.46, -0.95]}><sphereGeometry args={[0.03, 16, 12]} /></mesh>
    </group>
  )
}

/* ── Dust in the light ────────────────────────────────────────────────── */
export function Dust({ count }: { count: number }) {
  const points = useMemo(() => {
    const r = rng(77)
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(Array.from({ length: count }, () => [-2.4 + r() * 4.8, 0.2 + r() * 2.5, -2 + r() * 4]).flat()), 3))
    g.setAttribute('s', new BufferAttribute(new Float32Array(Array.from({ length: count }, () => r())), 1))
    const m = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 }, px: { value: 1 } },
      vertexShader: `attribute float s; uniform float t,px; varying float a; void main(){ vec3 p=position; p.x+=sin(t*.13+s*40.)*.22; p.y+=sin(t*.1+s*70.)*.18; p.z+=cos(t*.11+s*55.)*.22;
        vec4 v=modelViewMatrix*vec4(p,1.); a=(.35+.65*s)*(.55+.45*sin(t*.7+s*90.))*smoothstep(.35,1.2,-v.z); gl_PointSize=min(px*(.006+s*.007)*900./-v.z,9.*px); gl_Position=projectionMatrix*v; }`,
      fragmentShader: `uniform float k; varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(mix(vec3(1.,.78,.5),vec3(1.),1.-k)*smoothstep(.5,.05,d)*a*mix(.55,.34,k),1.); }`,
    })
    const p = new Points(g, m)
    p.raycast = () => {}
    return p
  }, [count])
  useEffect(() => () => { points.geometry.dispose(); (points.material as ShaderMaterial).dispose() }, [points])
  useFrame(({ gl }, dt) => {
    const u = (points.material as ShaderMaterial).uniforms
    if (!world.reduced) u.t.value += dt
    u.k.value = 1 - world.day
    u.px.value = gl.getPixelRatio()
  })
  return <primitive object={points} />
}

/* ── A cat, asleep on the blanket ─────────────────────────────────────── */
export function Cat() {
  const body = useRef<Group>(null)
  const ear = useRef<Group>(null)
  const purr = useRef(0)
  const torso = once('cat', () => {
    // a curled crescent: thick at the haunches, thinning toward the shoulders
    const g = new TorusGeometry(0.1, 0.078, 26, 54, Math.PI * 1.62)
    return warp(g, (x, y, z) => {
      const a = Math.atan2(y, x)
      const t = ((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 1.62)
      const R = 0.1
      const cx = Math.cos(a) * R
      const cy = Math.sin(a) * R
      const k = 0.62 + 0.52 * Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.86 + 0.42)
      return [cx + (x - cx) * k, (cy + (y - cy) * k) * 0.88, z * k * 0.98]
    })
  })
  const tail = once('cattail', () => {
    const c = new CatmullRomCurve3([new Vector3(0.11, -0.02, -0.03), new Vector3(0.17, 0.07, -0.045), new Vector3(0.12, 0.165, -0.045), new Vector3(0, 0.185, -0.045), new Vector3(-0.1, 0.15, -0.04)])
    return new TubeGeometry(c, 40, 0.0165, 12)
  })
  useFrame(({ clock }, dt) => {
    purr.current = MathUtils.damp(purr.current, 0, 0.8, dt)
    if (world.reduced) return
    const t = clock.elapsedTime
    if (body.current) {
      const b = 1 + Math.sin(t * 1.5) * 0.017
      body.current.scale.set(1, 1, b + Math.sin(t * 60) * 0.006 * purr.current)
    }
    if (ear.current) ear.current.rotation.z = -0.4 + (Math.sin(t * 0.9) > 0.985 || purr.current > 0.4 ? Math.sin(t * 30) * 0.16 : 0)
  })
  const ball = (r: number) => once(`ball${r}`, () => new SphereGeometry(r, 26, 20))
  const earG = once('catear', () => warp(new ConeGeometry(0.0225, 0.042, 16, 4), (x, y, z) => [x, y, z * 0.42]))
  return (
    <Interactive id="cat" position={[ROOM.x0 + 0.72, 0.53, 0.72]} rotation={[-Math.PI / 2, 0, 2.5]} hit={[0.42, 0.4, 0.2]}
      onActivate={() => { purr.current = 1; blip('purr'); useStore.getState().notify('Purrrr. The cat approves of this visit.') }}>
      <group ref={body}>
        <M g={torso} m={mats.fur} />
        <M g={ball(0.072)} m={mats.fur} p={[0.03, -0.045, -0.012]} />
        <M g={tail} m={mats.fur} />
        {/* head resting on the paws */}
        <group position={[-0.02, -0.128, 0.012]} rotation={[0.5, 0, 0.2]}>
          <M g={once('cathead', () => new SphereGeometry(0.056, 28, 22).scale(1.06, 0.9, 0.92))} m={mats.fur} />
          <M g={once('catmuzzle', () => new SphereGeometry(0.024, 20, 16).scale(1.2, 0.9, 0.8))} m={mats.furLight} p={[0, -0.036, 0.018]} />
          <M g={ball(0.0045)} m={mats.pillowAccent} p={[0, -0.052, 0.03]} quiet />
          {[-1, 1].map((s) => <M key={s} g={once('catlid', () => new TorusGeometry(0.009, 0.0016, 6, 14, Math.PI))} m={mats.furLight} p={[s * 0.021, -0.041, 0.038]} r={[0.8, 0, Math.PI]} quiet />)}
          <M g={earG} m={mats.fur} p={[-0.034, 0.012, 0.05]} r={[1.15, 0, 0.35]} />
          <group ref={ear} position={[0.034, 0.012, 0.05]} rotation={[1.15, 0, -0.4]}><M g={earG} m={mats.fur} /></group>
        </group>
        <M g={once('catpaw', () => new SphereGeometry(0.022, 18, 14).scale(1.6, 0.9, 0.72))} m={mats.furLight} p={[-0.075, -0.148, -0.03]} r={[0, 0, 0.5]} />
      </group>
    </Interactive>
  )
}

export const Backdrop = () => {
  const m = useMemo(() => new ShaderMaterial({
    side: 1, depthWrite: false, uniforms: { d: { value: 0 } },
    vertexShader: 'varying vec3 p; void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float d; varying vec3 p; float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);} void main(){ float y=p.y*.5+.5; vec3 n=mix(vec3(.0035,.0045,.010),vec3(.016,.017,.042),smoothstep(.0,.62,y)); vec3 a=mix(vec3(.10,.15,.30),vec3(.27,.38,.62),smoothstep(.05,.62,y)); gl_FragColor=vec4(mix(n,a,d)+(h(gl_FragCoord.xy)-.5)*.004,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
  }), [])
  useFrame(() => { m.uniforms.d.value = world.day })
  return <mesh material={m} renderOrder={-10} raycast={() => {}}><sphereGeometry args={[26, 32, 24]} /></mesh>
}

/** Soft pool of light under the floating room. */
export const GroundGlow = () => {
  const m = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { d: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float d; varying vec2 u; void main(){ float r=length(u)*2.; float a=smoothstep(1.,.12,r); gl_FragColor=vec4(mix(vec3(.05,.045,.12),vec3(.13,.15,.24),d),a*a*mix(.9,.42,d));
    #include <colorspace_fragment>
    }`,
  }), [])
  useFrame(() => { m.uniforms.d.value = world.day })
  return <mesh material={m} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.175, 0.1]} raycast={() => {}}><planeGeometry args={[13, 12]} /></mesh>
}
