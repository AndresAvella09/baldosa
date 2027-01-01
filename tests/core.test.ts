import { describe, expect, it } from 'vitest'
import { factorQuadratic, pairsOf, sumProduct } from '@/core/factor'
import { checkExpanded, checkFactored, parse, toPoly } from '@/core/parse'
import { add, commonVars, eq, evaluate, lin, mono, mul, num, pow, productTex, quad, tex } from '@/core/poly'

const P = (s: string) => toPoly(parse(s))

describe('polinomios', () => {
  it('multiplica y simplifica', () => {
    expect(eq(mul(lin(1, 2), lin(1, 3)), quad(1, 5, 6))).toBe(true)
    expect(eq(mul(lin(1, 3), lin(1, -3)), quad(1, 0, -9))).toBe(true)
    expect(eq(pow(add(mono(1, 'a'), mono(1, 'b')), 2), P('a²+2ab+b²'))).toBe(true)
  })
  it('escribe LaTeX limpio', () => {
    expect(tex(quad(1, -1, -6))).toBe('x^{2}-x-6')
    expect(tex(quad(-1, 0, 4))).toBe('-x^{2}+4')
    expect(tex(num(0))).toBe('0')
    expect(productTex([lin(1, 3), lin(1, 3)])).toBe('(x+3)^{2}')
    expect(productTex([lin(1, 3)], mono(2, 'x'))).toBe('2x(x+3)')
  })
  it('encuentra letras comunes', () => {
    expect(commonVars(P('6x²y+9xy'))).toBe('xy')
    expect(commonVars(P('6x²+9'))).toBe('')
  })
})

describe('lector de expresiones', () => {
  it('entiende la escritura natural', () => {
    expect(eq(P('(x+2)(x+3)'), P('x^2+5x+6'))).toBe(true)
    expect(eq(P('2x(x − 4)'), P('2x²-8x'))).toBe(true)
    expect(eq(P('-(x-3)²'), P('-x²+6x-9'))).toBe(true)
    expect(evaluate(P('3x+2'), { x: 4 })).toBe(14)
  })
  it('explica los errores de escritura', () => {
    for (const bad of ['', '(x+2', 'x+', 'x++2', '()', 'x)', 'x^', '3$']) expect(() => parse(bad), bad).toThrow()
  })
  it('revisa la forma desarrollada', () => {
    const t = quad(1, 6, 9)
    expect(checkExpanded(parse('x²+6x+9'), t)).toBe('ok')
    expect(checkExpanded(parse('9+6x+x²'), t)).toBe('ok')
    expect(checkExpanded(parse('x²+3x+3x+9'), t)).toBe('sin-simplificar')
    expect(checkExpanded(parse('(x+3)²'), t)).toBe('sin-desarrollar')
    expect(checkExpanded(parse('x²+9'), t)).toBe('distinto')
    expect(checkExpanded(parse('x²+2*3x+9'), t)).toBe('sin-simplificar')
    expect(checkExpanded(parse('x*x+6x+9'), t)).toBe('sin-simplificar')
  })
  it('revisa la forma factorizada', () => {
    const t = quad(2, 6, 0)
    const f = [lin(1, 3)]
    expect(checkFactored(parse('2x(x+3)'), t, f)).toBe('ok')
    expect(checkFactored(parse('(x+3)2x'), t, f)).toBe('ok')
    expect(checkFactored(parse('x(2x+6)'), t, f)).toBe('incompleto')
    expect(checkFactored(parse('2x²+6x'), t, f)).toBe('sin-factorizar')
    expect(checkFactored(parse('2x(x+6)'), t, f)).toBe('distinto')
    const s = quad(4, 0, -36)
    expect(checkFactored(parse('4(x+3)(x-3)'), s, [lin(1, 3), lin(1, -3)])).toBe('ok')
    expect(checkFactored(parse('(2x+6)(2x-6)'), s, [lin(1, 3), lin(1, -3)])).toBe('incompleto')
    expect(checkFactored(parse('(3-x)(2-x)'), quad(1, -5, 6), [lin(1, -2), lin(1, -3)])).toBe('ok')
    expect(checkFactored(parse('(x+3)²'), quad(1, 6, 9), [lin(1, 3), lin(1, 3)])).toBe('ok')
  })
})

describe('factorización', () => {
  it('suma y producto', () => {
    expect(sumProduct(7, 12)).toEqual([4, 3])
    expect(sumProduct(2, -8)).toEqual([4, -2])
    expect(sumProduct(1, 1)).toBeNull()
    for (const [p, q] of pairsOf(-12)) expect(p * q).toBe(-12)
    expect(pairsOf(12)).toHaveLength(6)
  })
  it('recupera cualquier trinomio a partir de sus factores', () => {
    let n = 0
    for (let m = 1; m <= 4; m++)
      for (let p = 1; p <= 4; p++)
        for (let a = -7; a <= 7; a++)
          for (let b = -7; b <= 7; b++) {
            const t = mul(lin(m, a), lin(p, b))
            const [A, B, C] = ['xx', 'x', ''].map((k) => t.get(k) ?? 0)
            const f = factorQuadratic(A, B, C)
            expect(f, `${A} ${B} ${C}`).not.toBeNull()
            const back = mul(num(f!.k), lin(...f!.left), lin(...f!.right))
            expect(eq(back, t), `${A} ${B} ${C}`).toBe(true)
            n++
          }
    expect(n).toBe(3600)
  })
  it('reconoce lo que no se factoriza sobre los enteros', () => {
    expect(factorQuadratic(1, 0, 4)).toBeNull()
    expect(factorQuadratic(1, 1, 1)).toBeNull()
    expect(factorQuadratic(1, 0, -7)).toBeNull()
  })
})
