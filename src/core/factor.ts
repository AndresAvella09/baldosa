import { gcd } from './poly'

export const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n))

export const gcdOf = (xs: number[]) => xs.reduce((g, n) => gcd(g, n), 0)

export function divisors(n: number): number[] {
  const m = Math.abs(n)
  const out: number[] = []
  for (let d = 1; d <= m; d++) if (m % d === 0) out.push(d)
  return out
}

/** Parejas de enteros {p, q} con p·q = c, sin repetir el orden. */
export function pairsOf(c: number): [number, number][] {
  const out: [number, number][] = []
  for (const d of divisors(c)) {
    const e = c / d
    if (d <= Math.abs(e)) {
      out.push([d, e])
      if (!(c < 0 && d === Math.abs(e))) out.push([-d, -e])
    }
  }
  return out
}

/** Dos enteros que suman s y multiplican p, o null si no existen. */
export function sumProduct(s: number, p: number): [number, number] | null {
  const d = s * s - 4 * p
  if (!isSquare(d)) return null
  const r = Math.sqrt(d)
  const m = (s + r) / 2
  const n = (s - r) / 2
  return Number.isInteger(m) ? [m, n] : null
}

export interface QuadFactor {
  /** Factor común numérico (con signo si a < 0). */
  k: number
  /** (m·x + n)(p·x + q), ambos primitivos y con m, p > 0. */
  left: [number, number]
  right: [number, number]
}

/** Factoriza a·x² + b·x + c con coeficientes enteros; null si no se puede sobre los enteros. */
export function factorQuadratic(a: number, b: number, c: number): QuadFactor | null {
  if (a === 0) return null
  let k = gcd(gcd(a, b), c)
  if (a < 0) k = -k
  const [A, B, C] = [a / k, b / k, c / k]
  const split = sumProduct(B, A * C)
  if (!split) return null
  const [u, v] = split
  // A·x² + u·x + v·x + C  →  se agrupa por filas
  const g = gcd(A, u) || A
  const left: [number, number] = [g, 0]
  const right: [number, number] = [A / g, u / g]
  left[1] = right[0] !== 0 ? v / right[0] : 0
  return { k, left, right }
}
