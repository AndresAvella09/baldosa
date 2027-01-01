/** Azar con semilla: el mismo número produce siempre el mismo ejercicio (útil para probar). */
export interface Rng {
  next(): number
  int(min: number, max: number): number
  pick<T>(xs: readonly T[]): T
  shuffle<T>(xs: readonly T[]): T[]
  chance(p: number): boolean
  /** Entero distinto de cero en [-max, max] con |n| >= min. */
  signed(min: number, max: number): number
}

export function makeRng(seed: number): Rng {
  let s = seed >>> 0
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1))
  return {
    next,
    int,
    pick: (xs) => xs[int(0, xs.length - 1)],
    shuffle: (xs) => {
      const a = [...xs]
      for (let i = a.length - 1; i > 0; i--) {
        const j = int(0, i)
        ;[a[i], a[j]] = [a[j], a[i]]
      }
      return a
    },
    chance: (p) => next() < p,
    signed: (min, max) => int(min, max) * (next() < 0.5 ? -1 : 1),
  }
}

export const randomSeed = () => Math.floor(Math.random() * 2 ** 31)
