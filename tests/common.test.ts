import { describe, expect, it } from 'vitest'
import { COMMON_X as X, commonLayout, FRAME } from '@/areas/algebra/common'

const value = (t: string) => {
  const m = /^(\d*(?:\{,\}\d+)?)(x\^\{2\}|x)?$/.exec(t)!
  return Number((m[1] || '1').replace('{,}', '.')) * (m[2] === 'x' ? X : m[2] ? X * X : 1)
}

describe('6x² + 9x con un alto compartido', () => {
  for (const n of [1, 2, 3]) for (const letter of [false, true]) {
    it(`alto ${n}${letter ? 'x' : ''}: conserva las áreas y no se sale del marco`, () => {
      const { loose, height, pieces } = commonLayout(n, letter)
      const [a, b] = pieces
      expect(a.w * a.h).toBeCloseTo(6 * X * X, 9)
      expect(b.w * b.h).toBeCloseTo(9 * X, 9)
      for (const p of pieces) {
        expect(p.x).toBeGreaterThanOrEqual(-1e-9)
        expect(p.y).toBeGreaterThanOrEqual(-1e-9)
        expect(p.x + p.w).toBeLessThanOrEqual(FRAME.w + 1e-9)
        expect(p.y + p.h).toBeLessThanOrEqual(FRAME.h + 1e-9)
      }
      expect(loose).toBe(n === 1 && !letter)
      if (loose) return
      // las medidas escritas son las medidas dibujadas
      expect(value(height)).toBeCloseTo(a.h, 9)
      for (const p of pieces) expect(value(p.tex)).toBeCloseTo(p.w, 9)
      expect(a.x + a.w).toBeCloseTo(b.x, 9)
      expect(pieces.every((p) => p.whole)).toBe(n !== 2)
    })
  }
})
