import type { Exercise } from './exercise'
import { checkExpanded, checkFactored, parse, ParseError, toPoly } from './parse'
import { eq, num, sub, tex, varsTex } from './poly'

export interface Feedback {
  /** ok: correcto · casi: equivalente pero sin terminar · no: incorrecto · escritura: no se entiende aún. */
  kind: 'ok' | 'casi' | 'no' | 'escritura'
  msg: string
}

const nameOf = (k: string) => (k ? `el término en $${varsTex(k)}$` : 'el número solo')
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`)
const upper = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Explica qué pasó con la respuesta en vez de decir solo «mal». */
export function diagnose(ex: Exercise, input: string): Feedback {
  const a = ex.answer
  if (a.type === 'choice') {
    const o = a.options[Number(input)]
    return { kind: o?.ok ? 'ok' : 'no', msg: o?.why ?? '' }
  }
  let node
  try {
    node = parse(input)
  } catch (e) {
    return { kind: 'escritura', msg: e instanceof ParseError ? e.message : 'Revisa cómo está escrita la respuesta.' }
  }
  const p = toPoly(node)
  const trap = ex.traps?.find((t) => eq(t.poly, p))

  if (a.type === 'number') {
    if (eq(p, num(a.value))) return { kind: 'ok', msg: ex.because }
    return { kind: 'no', msg: trap?.why ?? 'Ese número no cuadra. Vuelve a hacer la cuenta por partes o pide una pista.' }
  }

  if (a.type === 'expand') {
    const v = checkExpanded(node, a.poly)
    if (v === 'ok') return { kind: 'ok', msg: ex.because }
    if (v === 'sin-desarrollar') return { kind: 'casi', msg: 'Vale lo mismo, pero todavía quedan paréntesis. Multiplica hasta que solo haya sumas y restas.' }
    if (v === 'sin-simplificar') return { kind: 'casi', msg: 'Vas muy bien. Aún puedes juntar términos semejantes.' }
    if (trap) return { kind: 'no', msg: trap.why }
    const wrong = [...sub(p, a.poly).keys()].sort((x, y) => y.length - x.length)
    const right = [...a.poly.keys()].filter((k) => p.get(k) === a.poly.get(k)).sort((x, y) => y.length - x.length)
    const extra = wrong.filter((k) => !a.poly.has(k))
    if (right.length && !extra.length) return { kind: 'no', msg: `${upper(list(right.map(nameOf)))} ${right.length > 1 ? 'están' : 'está'} bien. Revisa ${list(wrong.map(nameOf))}.` }
    if (extra.length) return { kind: 'no', msg: `${upper(list(extra.map(nameOf)))} no debería aparecer. ${right.length ? `En cambio, ${list(right.map(nameOf))} ${right.length > 1 ? 'están' : 'está'} bien.` : 'Revisa qué se multiplica con qué.'}` }
    return { kind: 'no', msg: 'Todavía no encaja. Prueba a dibujar el rectángulo y escribir el área de cada parte.' }
  }

  const v = checkFactored(node, a.poly, a.factors)
  if (v === 'ok') return { kind: 'ok', msg: ex.because }
  if (v === 'sin-factorizar') return { kind: 'casi', msg: 'Es la misma expresión, pero sigue siendo una suma. Busca un **producto**: los lados del rectángulo.' }
  if (v === 'incompleto') return { kind: 'casi', msg: 'Es correcto, pero no has terminado: algún factor todavía se puede partir más.' }
  if (trap) return { kind: 'no', msg: trap.why }
  if (node.t !== 'prod' && node.t !== 'pow' && node.t !== 'neg') return { kind: 'no', msg: 'La respuesta tiene que ser un producto, con paréntesis que se multiplican.' }
  return { kind: 'no', msg: `Si multiplicas tu respuesta sale $${tex(p)}$, y buscamos $${tex(a.poly)}$.` }
}
