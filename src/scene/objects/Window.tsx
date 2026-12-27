import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, LinearMipmapLinearFilter, PlaneGeometry, RepeatWrapping, ShaderMaterial } from 'three'
import { world } from '../animation/world'
import { ROOM, WINDOW } from '../layout'
import { M } from '../materials/M'
import { once, rbox, rng, warp } from '../materials/geometry'
import { mats } from '../materials/materials'

/** R = building, G = lit window, B = warmth of that window. Wraps horizontally. */
function cityLayer(seed: number, count: number, minH: number, maxH: number, win: number) {
  const w = 1024
  const h = 512
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const r = rng(seed)
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  let x = 0
  const step = w / count
  while (x < w - 4) {
    const bw = Math.min(w - x, step * (0.6 + r() * 0.9))
    const bh = h * (minH + (maxH - minH) * Math.pow(r(), 1.7))
    const shade = 130 + Math.floor(r() * 110)
    const top = h - bh
    g.fillStyle = `rgb(${shade},0,0)`
    g.fillRect(x, top, bw, bh)
    if (r() > 0.55) g.fillRect(x + bw * 0.2, top - h * 0.025, bw * 0.55, h * 0.03)
    if (r() > 0.72) g.fillRect(x + bw * 0.48, top - h * 0.1, Math.max(2, bw * 0.03), h * 0.1)
    const density = 0.12 + r() * 0.34
    const cw = win
    const ch = win * 1.35
    const warm = r() > 0.3
    for (let wy = top + ch; wy < h - ch; wy += ch * 1.75)
      for (let wx = x + cw; wx < x + bw - cw * 1.3; wx += cw * 1.7) {
        if (r() > density) continue
        const b = 110 + r() * 145
        g.fillStyle = `rgb(${shade},${b | 0},${(warm ? 170 + r() * 85 : r() * 130) | 0})`
        g.fillRect(wx, wy, cw, ch)
      }
    x += bw + (r() > 0.75 ? step * 0.14 : 0)
  }
  const t = new CanvasTexture(c)
  t.wrapS = RepeatWrapping
  t.minFilter = LinearMipmapLinearFilter
  t.anisotropy = 4
  return t
}

const vertexShader = /* glsl */ `
varying vec2 vP; varying vec3 vCam;
void main(){
  vP = position.xy;
  vCam = (inverse(modelMatrix) * vec4(cameraPosition,1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
}`

const fragmentShader = /* glsl */ `
precision highp float;
uniform sampler2D uFar,uMid,uNear; uniform float uTime,uDay,uRain; uniform vec2 uSize;
varying vec2 vP; varying vec3 vCam;
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return s;}

// Drops that gather, hesitate and run. xy = refraction, z = wetness.
vec3 drops(vec2 uv,float t,float seed){
  vec2 grid=vec2(9.,2.2);
  vec2 cell=uv*grid; float col=floor(cell.x);
  cell.y+=t*.32*(.6+h21(vec2(col,seed)))+h21(vec2(col,seed+3.))*9.;
  vec2 id=floor(cell); vec2 f=fract(cell)-.5;
  float n=h21(id+seed); float life=fract(t*.13+n);
  float x=(n-.5)*.55+sin(uv.y*18.+n*20.)*.05;
  float y=(smoothstep(0.,.85,life)-smoothstep(.85,1.,life))*.8-.4;
  y=-y*.9;
  vec2 q=(f-vec2(x,y))/grid*vec2(1.,1.);
  float r=.0065+.011*h21(id+seed+7.);
  float d=length(q*vec2(1.,.78));
  float drop=smoothstep(r,r*.35,d)*step(.28,n);
  float trail=smoothstep(r*.75,0.,abs(q.x))*smoothstep(0.,.03,q.y)*smoothstep(.22,.0,q.y)*step(.28,n);
  float beads=smoothstep(r*.45,0.,length(vec2(q.x,(fract(uv.y*46.)-.5)/46.)))*trail;
  return vec3(-(q/r)*(drop+beads*.6), max(drop,max(beads*.7,trail*.35)));
}
vec3 still(vec2 uv,float seed){
  vec2 g=uv*34.; vec2 id=floor(g); vec2 f=fract(g)-.5; float n=h21(id+seed);
  vec2 q=f-(vec2(n,h21(id+seed+2.))-.5)*.6; float r=.07+.15*n*n;
  float life=smoothstep(0.,.2,fract(uTime*.03+n*7.))*smoothstep(1.,.7,fract(uTime*.03+n*7.));
  float d=smoothstep(r,r*.4,length(q))*step(.52,n)*life; return vec3(-(q/r)*d*.7,d*.8);
}
vec4 layer(sampler2D t,vec2 p,vec2 dir,float depth,vec2 size,float base,float bias){
  vec2 hit=p+dir*depth*vec2(.55,.085);
  vec2 uv=vec2(hit.x/size.x,(hit.y-base)/size.y);
  vec4 c=texture2D(t,vec2(uv.x,clamp(uv.y,0.,1.)),bias);
  c.a=smoothstep(.12,.3,c.r)*step(uv.y,.995); if(uv.y<0.)c=vec4(.6,0.,0.,1.); return c;
}
vec3 cityCol(vec4 c,vec3 nightTone,vec3 dayTone,float blink){
  float lit=c.g*step(.2,c.g);
  vec3 win=mix(vec3(.3,.5,1.),vec3(1.,.5,.16),smoothstep(.2,.75,c.b))*lit;
  vec3 n=nightTone*(.6+c.r*.7)+win*1.55*blink;
  vec3 d=dayTone*(.72+c.r*.45)-lit*.12;
  return mix(n,d,uDay);
}
void main(){
  vec3 ray=vec3(vP,0.)-vCam; vec2 dir=ray.xy/max(.18,-ray.z);
  dir=clamp(dir,vec2(-2.2),vec2(2.2));
  vec2 g=vP; float t=uTime;
  vec3 wet=(drops(g,t,1.7)+drops(g*1.45+3.1,t*1.15,8.2)*.8+still(g,4.4))*uRain;
  float fog=(1.-clamp(wet.z*1.6,0.,1.))*uRain;
  vec2 p=vP-wet.xy*.13; float bias=fog*1.5;

  float sy=p.y+dir.y*.35+.75;
  float glow=exp(-max(sy-.05,0.)*2.1);
  vec3 night=mix(vec3(.012,.018,.05),vec3(.10,.07,.19),smoothstep(1.7,.3,sy))+vec3(.42,.2,.16)*glow*.55;
  vec3 day=mix(vec3(.36,.6,.93),vec3(.95,.9,.84),smoothstep(1.6,.25,sy));
  float cl=fbm(vec2(p.x+dir.x*.7,sy*2.1)*1.5+vec2(t*.012,0.));
  night+=vec3(.12,.1,.2)*smoothstep(.45,.85,cl)*.7;
  day=mix(day,vec3(1.,.98,.95),smoothstep(.45,.75,cl)*.8);
  vec2 mp=vec2(p.x+dir.x*.62-1.05,p.y+dir.y*.2-.33);
  float md=length(mp);
  night+=vec3(1.,.93,.8)*(smoothstep(.088,.08,md)*(1.25-.35*fbm(mp*22.))+.09/(md*7.+.35)*.6);
  day+=vec3(1.,.85,.6)*(.05/(md+.06));
  float st=h21(floor((p+dir*.62)*95.)); night+=vec3(.8,.88,1.)*step(.9972,st)*(.5+.5*sin(t*2.+st*900.))*smoothstep(.75,1.3,sy);
  vec3 col=mix(night,day,uDay);

  float tw=.93+.07*sin(t*.7);
  vec4 a=layer(uFar,p,dir,9.,vec2(4.4,1.5),-.8,bias);  col=mix(col,cityCol(a,vec3(.055,.05,.11),vec3(.62,.72,.86),tw*.7),a.a);
  col=mix(col,mix(vec3(.13,.09,.2),vec3(.86,.88,.92),uDay),.24*smoothstep(.8,-.4,p.y));
  vec4 b=layer(uMid,p,dir,5.2,vec2(3.6,1.35),-.86,bias); col=mix(col,cityCol(b,vec3(.035,.035,.08),vec3(.46,.56,.7),1.),b.a);
  vec4 c=layer(uNear,p,dir,2.6,vec2(3.2,1.0),-.9,bias); col=mix(col,cityCol(c,vec3(.016,.018,.045),vec3(.33,.4,.52),1.1),c.a);
  // aircraft warning lights
  float bl=pow(.5+.5*sin(t*1.9),12.); vec2 bp=p+dir*vec2(2.86,.44); vec2 bg=vec2(fract(bp.x*.62)-.5,bp.y-.13);
  col+=vec3(1.,.12,.1)*bl*smoothstep(.014,.0,length(bg*vec2(1.6,1.)))*2.5*(1.-uDay);

  // rain falling beyond the glass
  float rain=0.; for(int i=0;i<2;i++){float s=1.+float(i)*.8; vec2 rp=(vP+dir*(1.+float(i)))*vec2(26.,1.5)*s; rp.x+=rp.y*.35;
    float rc=floor(rp.x); float ry=fract(rp.y+t*(3.2+h21(vec2(rc,2.))*1.6)+h21(vec2(rc,5.))*8.);
    rain+=smoothstep(.62,1.,ry)*smoothstep(.5,.1,abs(fract(rp.x)-.5))*step(.62,h21(vec2(rc,9.+float(i))))*(.34/s);}
  col+=mix(vec3(.5,.6,.9)*.22,vec3(.35),uDay)*rain*uRain;
  col+=wet.z*mix(vec3(.035,.045,.08),vec3(.05),uDay);
  // condensation creeping up from the sill
  float mist=smoothstep(-.15,-.8,vP.y+fbm(vP*3.)*.3)*fog; col=mix(col,mix(vec3(.10,.09,.17),vec3(.88,.9,.94),uDay),mist*.4);
  col*=mix(1.12,1.0,uDay);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export function WindowView() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uDay: { value: 0 },
          uRain: { value: 1 },
          uSize: { value: [WINDOW.w, WINDOW.h] },
          uFar: { value: cityLayer(11, 26, 0.35, 0.95, 3) },
          uMid: { value: cityLayer(29, 15, 0.28, 0.92, 5) },
          uNear: { value: cityLayer(47, 9, 0.22, 0.74, 8) },
        },
      }),
    [],
  )
  useFrame((_, dt) => {
    const u = material.uniforms
    if (!world.reduced) u.uTime.value += Math.min(dt, 0.05)
    u.uDay.value = world.day
    u.uRain.value = 1 - world.day * 0.72
  })
  const g = once('win-plane', () => new PlaneGeometry(WINDOW.w, WINDOW.h))
  return <mesh geometry={g} material={material} position={[ROOM.x0 - 0.085, WINDOW.y, WINDOW.z]} rotation={[0, Math.PI / 2, 0]} />
}

const curtain = (seed: number) =>
  once(`curtain${seed}`, () => {
    const r = rng(seed)
    const phase = r() * 6
    return warp(new PlaneGeometry(0.42, 2.02, 60, 14), (x, y, z) => {
      const open = 0.75 + 0.25 * Math.min(1, Math.abs(y - 1) / 2)
      const k = x * 58 + phase
      return [x * open + Math.sin(k * 2) * 0.004, y, z + (Math.sin(k) * 0.026 + Math.sin(k * 0.43) * 0.012) * (0.75 + (1 - y) * 0.16)]
    })
  })

export function WindowFrame() {
  const { w, h, y, z } = WINDOW
  const x = ROOM.x0 - 0.045
  const bar = 0.032
  return (
    <group position={[x, y, z]} rotation={[0, Math.PI / 2, 0]}>
      <M g={rbox(w + 0.02, bar * 1.5, 0.08, 0.006)} m={mats.blackMetal} p={[0, h / 2 - bar * 0.7, 0]} />
      <M g={rbox(w + 0.02, bar * 1.5, 0.08, 0.006)} m={mats.blackMetal} p={[0, -h / 2 + bar * 0.7, 0]} />
      <M g={rbox(bar * 1.5, h, 0.08, 0.006)} m={mats.blackMetal} p={[-w / 2 + bar * 0.7, 0, 0]} />
      <M g={rbox(bar * 1.5, h, 0.08, 0.006)} m={mats.blackMetal} p={[w / 2 - bar * 0.7, 0, 0]} />
      <M g={rbox(bar, h, 0.045, 0.005)} m={mats.blackMetal} p={[-w / 6, 0, 0]} />
      <M g={rbox(bar, h, 0.045, 0.005)} m={mats.blackMetal} p={[w / 6, 0, 0]} />
      <M g={rbox(w, bar * 0.8, 0.045, 0.005)} m={mats.blackMetal} p={[0, h * 0.26, 0]} />
      {/* sill */}
      <M g={rbox(w + 0.16, 0.035, 0.22, 0.008)} m={mats.walnut} p={[0, -h / 2 - 0.016, 0.1]} />
      {/* curtain rail */}
      <group position={[0, h / 2 + 0.13, 0.13]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={mats.brass} castShadow><cylinderGeometry args={[0.011, 0.011, w + 0.62, 12]} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (w / 2 + 0.32), 0, 0]} material={mats.brass}><sphereGeometry args={[0.022, 16, 12]} /></mesh>
        ))}
      </group>
      <M g={curtain(3)} m={mats.curtain} p={[-w / 2 - 0.1, -0.13, 0.13]} />
      <M g={curtain(8)} m={mats.curtain} p={[w / 2 + 0.1, -0.13, 0.13]} />
    </group>
  )
}
