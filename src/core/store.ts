/** Progreso en localStorage. Si el navegador no lo permite, la app funciona en memoria. */
import { useSyncExternalStore } from 'react'

export type Level = 1 | 2 | 3
export interface SkillState {
  /** Dominio de 0 a 100; decide el nivel automático. */
  score: number
  ok: number
  seen: number
}
export interface Save {
  v: 1
  lessons: Record<string, { step: number; done: boolean }>
  skills: Record<string, SkillState>
  /** Una baldosa por acierto: letra de la habilidad + nivel. */
  mosaic: string[]
  rounds: number
  bestRun: number
  settings: { sound: boolean; theme: 'auto' | 'light' | 'dark'; tutor: boolean; level: 0 | Level }
}

const KEY = 'baldosa:v1'
const fresh = (): Save => ({
  v: 1,
  lessons: {},
  skills: {},
  mosaic: [],
  rounds: 0,
  bestRun: 0,
  settings: { sound: true, theme: 'auto', tutor: false, level: 0 },
})

function load(): Save {
  const base = fresh()
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return base
    const d = JSON.parse(raw) as Partial<Save>
    if (!d || typeof d !== 'object') return base
    return {
      ...base,
      ...d,
      v: 1,
      lessons: { ...d.lessons },
      skills: { ...d.skills },
      mosaic: Array.isArray(d.mosaic) ? d.mosaic : [],
      settings: { ...base.settings, ...d.settings },
    }
  } catch {
    return base
  }
}

let state = load()
const subs = new Set<() => void>()
export const getSave = () => state

export function update(fn: (s: Save) => Save) {
  state = fn(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* modo privado o cuota llena */
  }
  subs.forEach((f) => f())
}
export const useSave = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    getSave,
  )

export const resetProgress = () => update((s) => ({ ...fresh(), settings: s.settings }))

export const setSetting = <K extends keyof Save['settings']>(k: K, v: Save['settings'][K]) =>
  update((s) => ({ ...s, settings: { ...s.settings, [k]: v } }))

export const saveStep = (id: string, step: number, done: boolean) =>
  update((s) => ({
    ...s,
    lessons: { ...s.lessons, [id]: { step: done ? 0 : step, done: done || !!s.lessons[id]?.done } },
  }))

export const skillState = (s: Save, id: string): SkillState => s.skills[id] ?? { score: 0, ok: 0, seen: 0 }
export const levelOf = (score: number): Level => (score < 35 ? 1 : score < 70 ? 2 : 3)

/** Un acierto limpio sube más que uno con pistas; un error baja poco, para no castigar. */
export function recordAnswer(skill: string, code: string, level: Level, ok: boolean, hints: number, run: number) {
  update((s) => {
    const k = skillState(s, skill)
    const ceiling = level === 1 ? 45 : level === 2 ? 80 : 100
    const gain = hints === 0 ? 9 + level * 2 : 5
    const score = ok ? Math.max(k.score, Math.min(ceiling, k.score + gain)) : Math.max(0, k.score - 4)
    return {
      ...s,
      skills: { ...s.skills, [skill]: { score, ok: k.ok + (ok ? 1 : 0), seen: k.seen + 1 } },
      mosaic: ok ? [...s.mosaic, code + level].slice(-600) : s.mosaic,
      bestRun: Math.max(s.bestRun, run),
    }
  })
}
