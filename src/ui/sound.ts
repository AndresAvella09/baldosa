/** Sonidos sintetizados: cortos, suaves y sin descargar archivos. */
import { getSave } from '@/core/store'

let ctx: AudioContext | null = null
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]

function note(freq: number, at: number, dur: number, vol: number, type: OscillatorType = 'sine') {
  if (!ctx) return
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}
const hz = (semi: number) => 392 * 2 ** (semi / 12)

function play(fn: () => void) {
  if (!getSave().settings.sound) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    fn()
  } catch {
    /* sin audio: la app sigue igual */
  }
}

let lastTick = 0
export const sfx = {
  tick: () => {
    const now = performance.now()
    if (now - lastTick < 45) return
    lastTick = now
    play(() => note(hz(24), 0, 0.03, 0.018, 'triangle'))
  },
  snap: () => play(() => (note(hz(-5), 0, 0.09, 0.11, 'triangle'), note(hz(19), 0.01, 0.05, 0.03))),
  /** Cada acierto seguido sube un peldaño de la escala. */
  ok: (run = 0) => play(() => {
    const s = SCALE[Math.min(run, SCALE.length - 1)]
    note(hz(s), 0, 0.22, 0.09)
    note(hz(s + 7), 0.09, 0.34, 0.08)
  }),
  no: () => play(() => (note(hz(-8), 0, 0.18, 0.07), note(hz(-10), 0.1, 0.24, 0.06))),
  win: () => play(() => [0, 4, 7, 12, 16].forEach((s, i) => note(hz(s), i * 0.085, 0.5, 0.075))),
}
