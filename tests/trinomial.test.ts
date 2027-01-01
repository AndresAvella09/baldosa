import { expect, it } from 'vitest'
import { layoutTrinomial } from '@/areas/algebra/trinomial'
import { parse, toPoly } from '@/core/parse'
import { eq, mul, ZERO } from '@/core/poly'

const P = (t: string | null) => (t === null ? ZERO : toPoly(parse(t.replace(/\{|\}/g, ''))))

it('en el laboratorio, cada pieza es el producto exacto de sus lados', () => {
  let closed = 0
  let none = 0
  for (let a = 1; a <= 4; a++) for (let b = -15; b <= 15; b++) for (let c = -20; c <= 20; c++) {
    const base = layoutTrinomial(a, b, c, 0)
    if (!base.sol) {
      none++
      // si dice que no hay reparto entero, de verdad no lo hay
      for (let u = -120; u <= 120; u++) if (u * (b - u) === a * c) throw new Error(`${a},${b},${c} sí tiene reparto ${u}`)
      continue
    }
    for (const u of base.sol) {
      const l = layoutTrinomial(a, b, c, u)
      expect(l.closes && l.f).toBeTruthy()
      l.rows.forEach((r, i) => l.cols.forEach((k, j) => {
        expect(eq(mul(P(r.tex), P(k.tex)), P(l.cells[i][j])), `${a}x²+${b}x+${c}, u=${u}: ${r.tex}·${k.tex} ≠ ${l.cells[i][j]}`).toBe(true)
      }))
      closed++
    }
  }
  expect(closed).toBeGreaterThan(500)
  expect(none).toBeGreaterThan(500)
})
