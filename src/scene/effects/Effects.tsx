import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, FXAA, N8AO, Outline, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { type BloomEffect, BlendFunction, KernelSize, ToneMappingMode } from 'postprocessing'
import { HalfFloatType, NoToneMapping, type Object3D } from 'three'
import { useStore } from '@/store/useStore'
import { mix } from '../animation/world'
import { registry } from '../objects/Interactive'

function useSelection() {
  const hovered = useStore((s) => s.hovered)
  const focus = useStore((s) => s.focus)
  const item = useStore((s) => s.item)
  const [sel, setSel] = useState<Object3D[]>([])
  useEffect(() => {
    const id = hovered ?? (focus && ['github', 'about', 'certifications', 'terminal'].includes(focus) ? focus : null)
    if (!id) return setSel([])
    const parts = [...registry].filter(([k]) => k === id || k.startsWith(`${id}:`))
    const chosen = focus && item ? parts.filter(([k]) => k === id || k === `${id}:${item}`) : parts
    const out: Object3D[] = []
    chosen.forEach(([, o]) => o.traverse((c) => { if ((c as { isMesh?: boolean }).isMesh && !(c as { isInstancedMesh?: boolean }).isInstancedMesh && !((c as unknown as { material: { transparent?: boolean } }).material?.transparent)) out.push(c) }))
    setSel(out)
  }, [hovered, focus, item])
  return sel
}

/** Bloom only picks up materials brighter than white: LEDs, screens, bulbs. That makes it selective without extra passes. */
export function Effects() {
  const quality = useStore((s) => s.quality)
  const selection = useSelection()
  const gl = useThree((s) => s.gl)
  // Tone mapping always happens here, never in the materials, so switching medium/low rebuilds no shaders.
  useEffect(() => { gl.toneMapping = NoToneMapping }, [gl])
  const colors = useMemo(() => ({ visible: 0x9db8ff, hidden: 0x000000 }), [])
  const bloom = useRef<BloomEffect>(null)
  // in daylight, white linen is brighter than any LED: keep it from glowing
  useFrame(() => { if (bloom.current) bloom.current.intensity = mix(quality === 'high' ? 0.62 : 0.5, 0.1) })
  const low = quality === 'low'
  const high = quality === 'high'
  return (
    <EffectComposer ref={(c) => { if (import.meta.env.DEV) Object.assign(window, { __composer: c }) }} multisampling={0} frameBufferType={HalfFloatType} enableNormalPass={false} autoClear={false}>
      {low ? <></> : <N8AO aoRadius={0.32} distanceFalloff={0.7} intensity={2.3} quality={high ? 'medium' : 'performance'} halfRes={!high} color="#05060d" />}
      {low ? <></> : <Outline selection={selection} visibleEdgeColor={colors.visible} hiddenEdgeColor={colors.hidden} edgeStrength={3.2} blur kernelSize={KernelSize.SMALL} blendFunction={BlendFunction.SCREEN} xRay={false} resolutionScale={0.5} />}
      <Bloom ref={bloom} mipmapBlur luminanceThreshold={1.0} luminanceSmoothing={0.25} intensity={high ? 0.62 : 0.5} radius={0.68} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.42} />
      {low ? <FXAA /> : <SMAA />}
    </EffectComposer>
  )
}
