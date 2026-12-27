import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Certification } from '@/data/types'
import { paintArt, paintCertificate, paintPortrait, paintResume } from '@/utils/placeholders'

const texture = (c: HTMLCanvasElement) => {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}
export const drawResume = () => texture(paintResume())
export const drawCertificate = (c: Certification, i: number) => texture(paintCertificate(c, i))
export const drawPortrait = () => texture(paintPortrait())
export const drawArt = (kind: 0 | 1) => texture(paintArt(kind))
