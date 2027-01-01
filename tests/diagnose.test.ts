import { expect, it } from 'vitest'
import { renderToString } from 'katex'
import { chapters } from '@/areas/algebra/lessons'
import { skills } from '@/areas/algebra/skills'
import { diagnose } from '@/core/diagnose'
import type { Exercise } from '@/core/exercise'
import { checkFactored, parse, toPoly } from '@/core/parse'
import { eq, lin, mul, quad, tex } from '@/core/poly'
import { makeRng } from '@/core/rng'

const ex = (answer: Exercise['answer'], traps?: Exercise['traps']): Exercise => ({ ask: '', tex: '', vars: 'x', answer, hints: [], solution: '', because: 'porque sí', traps })
const sq = ex({ type: 'expand', poly: quad(1, 8, 16) }, [{ poly: quad(1, 0, 16), why: 'faltan franjas' }])
const fa = ex({ type: 'factor', poly: quad(1, 5, 6), factors: [lin(1, 2), lin(1, 3)] })

it('distingue correcto, casi, incorrecto y mal escrito', () => {
  expect(diagnose(sq, 'x²+8x+16').kind).toBe('ok')
  expect(diagnose(sq, 'x²+4x+4x+16').kind).toBe('casi')
  expect(diagnose(sq, '(x+4)²').kind).toBe('casi')
  expect(diagnose(sq, 'x²+16')).toEqual({ kind: 'no', msg: 'faltan franjas' })
  expect(diagnose(sq, 'x²+4x+16').msg).toBe('El término en $x^{2}$ y el número solo están bien. Revisa el término en $x$.')
  expect(diagnose(sq, 'x²+(').kind).toBe('escritura')
  expect(diagnose(fa, '(x+3)(x+2)').kind).toBe('ok')
  expect(diagnose(fa, 'x²+5x+6').kind).toBe('casi')
  expect(diagnose(fa, '(x+1)(x+6)').msg).toContain('x^{2}+7x+6')
})

it('toda respuesta generada se acepta al escribirla en el teclado', () => {
  for (const s of skills) for (const l of [1, 2, 3] as const) for (let i = 0; i < 60; i++) {
    const e = s.make(makeRng(i * 101 + l), l)
    const a = e.answer
    if (a.type === 'choice') expect(diagnose(e, String(a.options.findIndex((o) => o.ok))).kind).toBe('ok')
    else {
      const typed = a.type === 'number' ? String(a.value) : e.solution.replace(/\\(?:AB|[ABN])\{((?:[^{}]|\{\d\})*)\}/g, '$1').replace(/\^\{?2\}?/g, '²').replace(/\^\{?3\}?/g, '³').replace(/\^\{(\d)\}/g, '^$1')
      expect(diagnose(e, typed).kind, `${s.id} ${typed}`).toBe('ok')
    }
  }
})

it('las preguntas de las lecciones tienen una sola respuesta correcta y es la marcada', () => {
  let checked = 0
  const P = (t: string) => toPoly(parse(t.replace(/\^\{?(\d)\}?/g, '^$1').replace(/\\cdot/g, '*')))
  for (const c of chapters) for (const l of c.lessons) {
    expect(l.steps.length).toBeGreaterThanOrEqual(3)
    for (const s of l.steps) {
      const texts = [s.text, s.after ?? '', s.tutor ?? '', s.goal ?? '', s.quiz?.ask ?? '', ...(s.quiz?.options.map((o) => o.why) ?? [])].join(' ')
      expect((texts.match(/\$/g)?.length ?? 0) % 2, `${l.id}: $ sin cerrar`).toBe(0)
      for (const m of texts.matchAll(/\$([^$]+)\$/g)) expect(() => renderToString(m[1], { macros: { '\\A': '#1', '\\B': '#1', '\\AB': '#1', '\\N': '#1' } }), `${l.id}: ${m[1]}`).not.toThrow()
      if (!s.quiz) continue
      expect(s.quiz.options.filter((o) => o.ok)).toHaveLength(1)
      const m = /^\$(.+)=\\;\?\$$/.exec(s.quiz.ask) ?? /^Factoriza \$(.+)\$$/.exec(s.quiz.ask)
      if (!m) continue
      const target = P(m[1])
      const isFactor = s.quiz.ask.startsWith('Factoriza')
      for (const o of s.quiz.options) {
        const same = eq(P(o.label), target)
        if (o.ok) expect(same, `${l.id}: ${o.label}`).toBe(true)
        else if (same) expect(isFactor && /no está completo/.test(o.why), `${l.id}: ${o.label} también es correcta`).toBe(true)
      }
      checked++
    }
  }
  expect(checked).toBeGreaterThan(12)
})

it('los atajos del mapa son coherentes', () => {
  for (let p = -6; p <= 6; p++) for (let q = -6; q <= 6; q++) {
    const t = mul(lin(1, p), lin(1, q))
    expect(eq(toPoly(parse(tex(t).replace(/\{|\}/g, ''))), t)).toBe(true)
    if (p && q) expect(checkFactored(parse(`(x${p < 0 ? p : `+${p}`})(x${q < 0 ? q : `+${q}`})`), t, [lin(1, p), lin(1, q)])).toBe('ok')
  }
})
