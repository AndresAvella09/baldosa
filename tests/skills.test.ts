import { describe, expect, it } from 'vitest'
import { renderToString } from 'katex'
import { skills } from '@/areas/algebra/skills'
import type { Exercise } from '@/core/exercise'
import { checkExpanded, checkFactored, parse, toPoly } from '@/core/parse'
import { eq, mul, num, sub, type Poly } from '@/core/poly'
import { makeRng } from '@/core/rng'
import type { Level } from '@/core/store'

/** LaTeX → lo que escribiría una persona en el teclado. */
const typed = (t: string) => t.replace(/\\(?:AB|[ABN])\{([^{}]*(?:\{\d\})?[^{}]*)\}/g, '$1').replace(/\^\{(\d)\}/g, '^$1').replace(/\\cdot/g, '*').replace(/\\,/g, '')
const mathOf = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1])
const MACROS = { '\\A': '#1', '\\B': '#1', '\\AB': '#1', '\\N': '#1' }

/** Evalúa igualdades numéricas del texto, como 20^2+40+1=441. */
function checkEqualities(src: string, where: string) {
  for (const m of mathOf(src)) {
    if (!m.includes('=') || /[a-z]/i.test(m.replace(/\\(cdot|div)/g, ''))) continue
    const js = (t: string) => Number(new Function(`return (${t.replace(/\\cdot/g, '*').replace(/\\div/g, '/').replace(/(\d+|\))\s*\(/g, '$1*(').replace(/\^\{?(\d+)\}?/g, '**$1').replace(/--/g, '- -')})`)())
    const vals = m.split('=').map(js)
    for (const v of vals) expect(v, `${where}: ${m}`).toBe(vals[0])
  }
}

function verify(ex: Exercise, where: string) {
  for (const t of [ex.tex, ex.solution, ...[ex.ask, ex.because, ...ex.hints.map((h) => h.text), ...(ex.traps ?? []).map((x) => x.why)].flatMap(mathOf)]) {
    expect(() => renderToString(t, { macros: { ...MACROS }, strict: false }), `${where}: ${t}`).not.toThrow()
    expect(t, where).not.toMatch(/undefined|NaN|\+-|--|\+\+/)
  }
  for (const s of [ex.because, ...ex.hints.map((h) => h.text)]) checkEqualities(s, where)
  expect(ex.hints.length, where).toBeGreaterThanOrEqual(2)
  const a = ex.answer
  let target: Poly | null = null
  if (a.type === 'expand') {
    target = a.poly
    expect(checkExpanded(parse(typed(ex.solution)), a.poly), `${where}: ${ex.solution}`).toBe('ok')
    expect(eq(toPoly(parse(typed(ex.tex))), a.poly), `${where}: ${ex.tex} ≠ solución`).toBe(true)
  } else if (a.type === 'factor') {
    target = a.poly
    expect(checkFactored(parse(typed(ex.solution)), a.poly, a.factors), `${where}: ${ex.tex} → ${ex.solution}`).toBe('ok')
    expect(eq(toPoly(parse(typed(ex.tex))), a.poly), `${where}: ${ex.tex}`).toBe(true)
    expect(checkFactored(parse(typed(ex.tex)), a.poly, a.factors), `${where}: la consigna ya estaba factorizada`).not.toBe('ok')
    const rest = mul(...a.factors)
    expect(rest.size, where).toBeGreaterThan(1)
  } else if (a.type === 'number') {
    target = num(a.value)
    expect(Number.isInteger(a.value), where).toBe(true)
  } else {
    expect(a.options.filter((o) => o.ok), where).toHaveLength(1)
    expect(a.options.length, where).toBeGreaterThanOrEqual(3)
    expect(new Set(a.options.map((o) => o.label)).size, where).toBe(a.options.length)
  }
  for (const t of ex.traps ?? []) if (target) expect(sub(t.poly, target).size, `${where}: trampa igual a la respuesta en ${ex.tex}`).toBeGreaterThan(0)
  for (const h of ex.hints) {
    const f = h.fig
    if (!f) continue
    if (f.type === 'balance') {
      expect(f.L.x * f.val + f.L.u, where).toBe(f.R.x * f.val + f.R.u)
      expect(Math.max(f.L.u, f.R.u), where).toBeLessThanOrEqual(18)
    }
    if (f.type === 'quad' && f.c) expect(f.p * f.q, where).toBe(f.c)
    if (f.type === 'area') {
      // si la figura no avisa que es un esquema, sus medidas deben ser proporcionales
      if (!f.spec.approx) {
        const unit = [...f.spec.rows, ...f.spec.cols].filter((s) => /^-?\d+$/.test(s.tex)).map((s) => s.size / Math.abs(Number(s.tex)))
        for (const u of unit) expect(u, `${where}: escala`).toBeCloseTo(unit[0], 6)
        const ex_ = [...f.spec.rows, ...f.spec.cols].filter((s) => /^-?\d*x$/.test(s.tex)).map((s) => s.size / Math.abs(Number(s.tex.replace('x', '').replace(/^-?$/, '1'))))
        for (const u of ex_) expect(u, `${where}: escala de x`).toBeCloseTo(ex_[0], 6)
      }
      // las celdas visibles deben ser el producto de sus lados
      f.spec.rows.forEach((r, i) => f.spec.cols.forEach((c, j) => {
        const cell = f.spec.cells[i][j]
        if (cell) expect(eq(mul(toPoly(parse(typed(r.tex))), toPoly(parse(typed(c.tex)))), toPoly(parse(typed(cell)))), `${where}: ${r.tex}·${c.tex}=${cell}`).toBe(true)
        expect(r.size > 0 && c.size > 0, where).toBe(true)
      }))
    }
  }
}

describe.each(skills.map((s) => [s.id, s] as const))('ejercicios de %s', (_, skill) => {
  it.each([1, 2, 3] as Level[])('nivel %i: 300 ejercicios exactos', (level) => {
    const seen = new Set<string>()
    for (let seed = 1; seed <= 300; seed++) {
      const ex = skill.make(makeRng(seed * 7919 + level), level)
      verify(ex, `${skill.id} n${level} s${seed}`)
      seen.add(ex.ask + ex.tex)
    }
    expect(seen.size).toBeGreaterThan(8)
  })
})

it('cada habilidad tiene letra propia', () => expect(new Set(skills.map((s) => s.code)).size).toBe(skills.length))
