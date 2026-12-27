import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type Group } from 'three'
import { MOBILE_MAX } from './camera/shots'
import { useStore } from '@/store/useStore'
import { MAIN_MONITOR, SIDE_MONITOR } from './layout'
import { StaticBatch } from './materials/StaticBatch'
import { Books } from './objects/Books'
import { Artwork, Backdrop, Cat, Certificates, DeskLamp, DigitalClock, Duck, Dust, GroundGlow, Headphones, LightLines, Models, Mug, PhotoFrame } from './objects/Decor'
import { Bed, Bookcase, Chair, FloorLamp, Pouf, Rug, WallShelf } from './objects/Furniture'
import { Robot } from './objects/Robot'
import { Desk, Shell, ShellDynamic } from './objects/Shell'
import { DesktopPC, Keyboard, Laptop, MonitorBody, Monitors, Mouse, Phone, ResumeDoc } from './objects/Tech'
import { WindowFrame, WindowView } from './objects/Window'

/** On small screens the camera sits further back, so the chair politely rolls out of the shot. */
function RollingChair() {
  const ref = useRef<Group>(null)
  useFrame(({ size }, dt) => {
    const f = useStore.getState().focus
    const aside = size.width < MOBILE_MAX && f && ['skills', 'experience', 'contact', 'resume', 'terminal'].includes(f) ? 1 : 0
    const g = ref.current!
    g.position.x = MathUtils.damp(g.position.x, aside * -1.5, 4, Math.min(dt, 0.05))
    g.position.z = MathUtils.damp(g.position.z, aside * 0.5, 4, Math.min(dt, 0.05))
  })
  return <group ref={ref}><StaticBatch><Chair /></StaticBatch></group>
}

export function Room() {
  const quality = useStore((s) => s.quality)
  return (
    <>
      <Backdrop />
      <GroundGlow />
      <StaticBatch>
        <Shell />
        <Desk />
        <WindowFrame />
        <Bed />
        <Bookcase />
        <WallShelf />
        <Rug />
        <Pouf />
        <FloorLamp />
        <Headphones />
        <Mouse />
        <MonitorBody {...MAIN_MONITOR} />
        <MonitorBody {...SIDE_MONITOR} />
      </StaticBatch>
      <RollingChair />
      <ShellDynamic />
      <WindowView />
      <LightLines />
      <Models />
      <Books />
      <Artwork />
      <DigitalClock />

      <Laptop />
      <Monitors />
      <Keyboard />
      <DesktopPC />
      <Phone />
      <ResumeDoc />
      <PhotoFrame />
      <Certificates />
      <DeskLamp />
      <Mug />
      <Duck />
      <Cat />
      <Robot />
      <Dust count={quality === 'low' ? 40 : 130} />
    </>
  )
}
