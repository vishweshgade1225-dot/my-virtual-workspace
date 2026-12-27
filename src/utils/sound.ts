/** Everything you hear is synthesised here: no audio files, nothing plays until sound is switched on. */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let started = false

function noiseBuffer(ac: AudioContext, seconds: number) {
  const b = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate)
  const d = b.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1
    last = (last + 0.04 * w) / 1.04
    d[i] = last * 2.6 + w * 0.12
  }
  return b
}

export function setSound(on: boolean) {
  if (on && !ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
  }
  if (!ctx || !master) return
  if (on) void ctx.resume()
  if (on && !started) {
    started = true
    const src = ctx.createBufferSource()
    src.buffer = noiseBuffer(ctx, 5)
    src.loop = true
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 320
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 5200
    const g = ctx.createGain()
    g.gain.value = 0.2
    src.connect(hp).connect(lp).connect(g).connect(master)
    src.start()
    // a warm, barely-there room tone
    for (const [f, v] of [[110, 0.012], [164.8, 0.008], [220.6, 0.005]] as const) {
      const o = ctx.createOscillator()
      o.frequency.value = f
      const og = ctx.createGain()
      og.gain.value = v
      o.connect(og).connect(master)
      o.start()
    }
  }
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(on ? 0.7 : 0, ctx.currentTime, 0.5)
  if (!on) setTimeout(() => { if (master && master.gain.value < 0.02) void ctx?.suspend() }, 2500)
}

export function blip(kind: 'hover' | 'open' | 'close' | 'key' | 'lamp' | 'purr' | 'squeak') {
  if (!ctx || !master || ctx.state !== 'running') return
  const t = ctx.currentTime
  const tone = (f0: number, f1: number, dur: number, vol: number, type: OscillatorType = 'sine', at = 0) => {
    const o = ctx!.createOscillator()
    const g = ctx!.createGain()
    o.type = type
    o.frequency.setValueAtTime(f0, t + at)
    o.frequency.exponentialRampToValueAtTime(f1, t + at + dur)
    g.gain.setValueAtTime(0, t + at)
    g.gain.linearRampToValueAtTime(vol, t + at + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur)
    o.connect(g).connect(master!)
    o.start(t + at)
    o.stop(t + at + dur + 0.02)
  }
  if (kind === 'hover') tone(880, 920, 0.07, 0.025)
  if (kind === 'open') { tone(392, 420, 0.25, 0.07); tone(587, 620, 0.35, 0.05, 'sine', 0.07) }
  if (kind === 'close') { tone(587, 560, 0.2, 0.05); tone(392, 370, 0.3, 0.05, 'sine', 0.06) }
  if (kind === 'key') tone(1400 + Math.random() * 500, 500, 0.035, 0.05, 'triangle')
  if (kind === 'lamp') tone(2200, 300, 0.05, 0.12, 'square')
  if (kind === 'squeak') { tone(700, 1500, 0.09, 0.09, 'triangle'); tone(1400, 800, 0.12, 0.07, 'triangle', 0.1) }
  if (kind === 'purr') for (let i = 0; i < 22; i++) tone(52, 44, 0.05, 0.16, 'sawtooth', i * 0.055)
}
