import type { AreaSpec, Seg } from './AreaModel'
import { monoTex } from '@/core/poly'

/** Término = coeficiente y letras: [3, 'x'] es 3x; [-5, ''] es −5. */
export type Term = [number, string]

/** Escala: la x mide 3 y la unidad 0,5 (la y, 2,4, para que no parezca otra x). */
const X = 3
const Y = 2.4
const U = 0.5
const exact = ([c, v]: Term) => Math.abs(c) * (v === '' ? U : v === 'y' ? Y : X)
/** A escala solo si el tramo más corto se alcanza a ver y a leer. */
const legible = (ts: Term[]) => {
  const s = ts.map(exact)
  const total = s.reduce((a, b) => a + b, 0)
  return ts.every(([, v]) => v.length <= 1) && total <= 20 && Math.min(...s) / total >= 0.07
}
const schematic = ([c, v]: Term): number =>
  v === '' ? Math.min(4.6, Math.max(1.15, Math.abs(c) * 0.42)) : X * (1 + (Math.min(Math.abs(c), 5) - 1) * 0.42) * (v.length > 1 ? 1.25 : 1)

const segs = (ts: Term[], toScale: boolean, byPos: boolean): Seg[] =>
  ts.map((t, i) => ({
    tex: monoTex(t[0], t[1]),
    size: (toScale ? exact : schematic)(t),
    tone: byPos ? (i === 0 ? 'a' : 'b') : t[1] ? 'a' : 'b',
    neg: t[0] < 0,
  }))
export const times = (a: Term, b: Term): Term => [a[0] * b[0], [...(a[1] + b[1])].sort().join('')]

/** Modelo de área de (suma de rows) × (suma de cols). */
export function areaOf(rows: Term[], cols: Term[], opts: Partial<Pick<AreaSpec, 'hidden' | 'hideCols' | 'hideRows' | 'glow'>> & { byPos?: boolean } = {}): AreaSpec {
  const { byPos = false, ...rest } = opts
  const toScale = legible(rows) && legible(cols)
  return {
    approx: !toScale,
    rows: segs(rows, toScale, byPos),
    cols: segs(cols, toScale, byPos),
    cells: rows.map((r) => cols.map((c) => monoTex(...times(r, c)))),
    ...rest,
  }
}

/** Modelo de área con números: 20 + 1. A escala mientras el trozo pequeño se pueda leer. */
export function numbersArea(rows: number[], cols: number[], hidden?: boolean[][]): AreaSpec {
  const k = 5 / Math.abs(rows[0])
  const approx = [rows, cols].some((ns) => Math.min(...ns.map(Math.abs)) / ns.reduce((a, n) => a + Math.abs(n), 0) < 0.07)
  const s = (n: number, i: number): Seg => ({ tex: String(n), size: approx && i ? 1.3 : Math.abs(n) * k, tone: i === 0 ? 'a' : 'b', neg: n < 0 })
  return { approx, rows: rows.map(s), cols: cols.map(s), cells: rows.map((r) => cols.map((c) => String(r * c))), hidden }
}
