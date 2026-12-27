import {
  CanvasTexture, Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, NoColorSpace, RepeatWrapping,
  SRGBColorSpace, TextureLoader, Vector2, type MeshPhysicalMaterialParameters, type MeshStandardMaterialParameters, type Texture,
} from 'three'

const loader = new TextureLoader()
async function tex(file: string, repeat: number | [number, number], srgb = false): Promise<Texture> {
  const t = await loader.loadAsync(`/textures/${file}.webp`)
  t.wrapS = t.wrapT = RepeatWrapping
  if (typeof repeat === 'number') t.repeat.set(repeat, repeat)
  else t.repeat.set(...repeat)
  t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace
  t.anisotropy = 8
  return t
}

const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial(p)
const phys = (p: MeshPhysicalMaterialParameters) => new MeshPhysicalMaterial(p)

function rugTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 720
  const g = c.getContext('2d')!
  g.fillStyle = '#d9d0c1'
  g.fillRect(0, 0, 1024, 720)
  // overlapping arcs, like slow ripples
  const arcs: [number, number, string][] = [[180, 720, '#2b3555'], [1024, 120, '#8d7fb8'], [620, 760, '#c98a55']]
  for (const [x, y, col] of arcs)
    for (let r = 300; r > 40; r -= 52) {
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.strokeStyle = col
      g.globalAlpha = 0.85
      g.lineWidth = 17
      g.stroke()
    }
  g.globalAlpha = 1
  g.strokeStyle = '#2b3555'
  g.lineWidth = 9
  g.strokeRect(26, 26, 972, 668)
  // woven grain
  const d = g.getImageData(0, 0, 1024, 720)
  for (let i = 0; i < d.data.length; i += 4) {
    const px = (i / 4) % 1024
    const py = (i / 4 / 1024) | 0
    const w = 0.86 + 0.1 * Math.sin(px * 1.57) * Math.sin(py * 1.57) + Math.random() * 0.14
    d.data[i] *= w
    d.data[i + 1] *= w
    d.data[i + 2] *= w
  }
  g.putImageData(d, 0, 0)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

async function build() {
  const [floorC, floorN, floorR, walnutC, walnutN, walnutR, plasterN, linenN, linenC, fleeceN, blanketC, blanketN] = await Promise.all([
    tex('wood_floor_Diffuse', [2.4, 2.1], true), tex('wood_floor_nor_gl', [2.4, 2.1]), tex('wood_floor_Rough', [2.4, 2.1]),
    tex('walnut_veneer_02_Diffuse', [1.1, 1.1], true), tex('walnut_veneer_02_nor_gl', 1.1), tex('walnut_veneer_02_Rough', 1.1),
    tex('painted_plaster_wall_nor_gl', 0.7), tex('rough_linen_nor_gl', 5), tex('rough_linen_Diffuse', 5, true),
    tex('knitted_fleece_nor_gl', 6), tex('wool_boucle_Diffuse', 2.4, true), tex('wool_boucle_nor_gl', 2.4),
  ])
  const n = (x: number) => new Vector2(x, x)

  const plaster = { normalMap: plasterN, normalScale: n(0.5), roughness: 0.93 }
  const linen = { normalMap: linenN, normalScale: n(0.9), roughness: 0.96 }
  const walnut = { map: walnutC, normalMap: walnutN, roughnessMap: walnutR, normalScale: n(0.4) }

  return {
    floor: std({ map: floorC, normalMap: floorN, roughnessMap: floorR, color: '#a98f7c', roughness: 0.72, normalScale: n(0.6), envMapIntensity: 0.9 }),
    wall: std({ ...plaster, color: '#4d5268' }),
    wallWarm: std({ ...plaster, color: '#595c70' }),
    trim: std({ color: '#23283a', roughness: 0.55 }),
    walnut: std({ ...walnut, color: '#b58a68', roughness: 0.62 }),
    walnutDark: std({ ...walnut, color: '#6b4c38', roughness: 0.7 }),
    oak: std({ ...walnut, color: '#e2b98f', roughness: 0.68 }),
    blackMetal: std({ color: '#15171d', metalness: 0.75, roughness: 0.42 }),
    darkPlastic: std({ color: '#17191f', roughness: 0.55, metalness: 0.1 }),
    softPlastic: std({ color: '#22252e', roughness: 0.78 }),
    aluminium: std({ color: '#b9bdc8', metalness: 0.92, roughness: 0.32 }),
    darkAlu: std({ color: '#5a5f6d', metalness: 0.9, roughness: 0.36 }),
    brass: std({ color: '#c79a55', metalness: 0.95, roughness: 0.3 }),
    white: std({ color: '#ece8df', roughness: 0.5 }),
    ceramic: phys({ color: '#26304a', roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    ceramicLight: phys({ color: '#e6dccb', roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    rubber: std({ color: '#0f1014', roughness: 0.9 }),
    mesh: std({ color: '#262a36', roughness: 0.85, transparent: true, opacity: 0.94, side: DoubleSide }),
    cushion: std({ ...linen, color: '#2c3247' }),
    sheet: std({ ...linen, map: linenC, color: '#f1ece4' }),
    duvet: std({ ...linen, color: '#5a668c' }),
    pillow: std({ ...linen, color: '#e8dfd2' }),
    pillowAccent: std({ ...linen, color: '#c98549' }),
    curtain: std({ ...linen, color: '#8b90a8', side: DoubleSide }),
    felt: std({ normalMap: fleeceN, normalScale: n(0.5), color: '#1c2131', roughness: 0.97 }),
    knit: std({ normalMap: fleeceN, normalScale: n(1.4), color: '#b9a58c', roughness: 0.98 }),
    blanket: std({ map: blanketC, normalMap: blanketN, normalScale: n(1.1), color: '#e8d9c4', roughness: 0.97, side: DoubleSide }),
    rug: std({ map: rugTexture(), normalMap: linenN, normalScale: n(0.8), roughness: 1 }),
    paper: std({ color: '#f4efe6', roughness: 0.92 }),
    coffee: phys({ color: '#2a140a', roughness: 0.12, clearcoat: 1 }),
    glass: phys({ color: '#cfe0ff', metalness: 0, roughness: 0.06, transparent: true, opacity: 0.13, envMapIntensity: 1.6, depthWrite: false }),
    pcGlass: phys({ color: '#8090b8', roughness: 0.05, transparent: true, opacity: 0.16, envMapIntensity: 1.4, depthWrite: false }),
    pcb: std({ color: '#10151d', roughness: 0.6, metalness: 0.3 }),
    leather: std({ color: '#7a4a2c', roughness: 0.62 }),
    fur: std({ color: '#2a2a31', roughness: 1 }),
    furLight: std({ color: '#d8cfc4', roughness: 1 }),
    robot: phys({ color: '#eceaf4', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    robotFace: phys({ color: '#0b0e1a', roughness: 0.12, clearcoat: 1 }),
    leafDark: std({ color: '#3b6b46', roughness: 0.6, side: DoubleSide }),
  }
}

export type Materials = Awaited<ReturnType<typeof build>>
/** Filled before the scene renders (the scene suspends on `materialsReady`). */
export const mats = {} as Materials
export const materialsReady = build().then((m) => {
  Object.assign(mats, m)
  return true
})

export const PALETTE = {
  electric: new Color('#4d8dff'),
  violet: new Color('#9a7bff'),
  amber: new Color('#ffb566'),
}
