import { factorQuadratic, sumProduct, type QuadFactor } from '@/core/factor'
import { monoTex } from '@/core/poly'
import type { Seg } from '@/figures/AreaModel'

export interface TrinomialLayout {
  v: number
  ac: number
  /** Las diagonales coinciden: u·v = a·c. */
  closes: boolean
  /** Un reparto entero que cierra, si existe. */
  sol: [number, number] | null
  f: QuadFactor | null
  rows: Seg[]
  cols: Seg[]
  cells: (string | null)[][]
}

const R = 3.2
const side = ([m, n]: [number, number]): Seg[] => [
  { tex: monoTex(m, 'x'), size: R * (1 + (m - 1) * 0.35), tone: 'a', n: m },
  { tex: String(n), size: n === 0 ? 0 : Math.max(1.3, Math.min(3.6, Math.abs(n) * 0.5)), tone: 'b', neg: n < 0, n: Math.abs(n) },
]
const unknown = (): Seg[] => [{ tex: '?', size: 3.4, tone: 'a' }, { tex: '?', size: 2, tone: 'b' }]

/** Cuatro piezas de a·x² + b·x + c con las franjas repartidas en u y b − u. */
export function layoutTrinomial(a: number, b: number, c: number, u: number): TrinomialLayout {
  const v = b - u
  const ac = a * c
  const closes = u * v === ac
  const f = closes ? factorQuadratic(a, b, c) : null
  let rows = unknown()
  let cols = unknown()
  if (f) {
    // el factor común numérico se queda en un lado para que las cuatro piezas estén completas
    const L: [number, number] = [f.left[0] * f.k, f.left[1] * f.k]
    // la primera fila debe conservar sus u franjas
    const same = L[0] * f.right[1] === u
    rows = side(same ? L : f.right)
    cols = side(same ? f.right : L)
  }
  const cells = [[a, u], [v, c]].map((r, i) => r.map((k, j) => (k === 0 ? null : monoTex(k, ['xx', 'x', ''][i + j]))))
  return { v, ac, closes, sol: sumProduct(b, ac), f, rows: rows.filter((s) => s.size), cols: cols.filter((s) => s.size), cells }
}
