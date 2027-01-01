import { add, eq, isPrimitive, mono, mul, num, pow, scale, type Poly } from './poly'

/** Árbol de una expresión escrita por la persona. */
export type Node =
  | { t: 'num'; v: number }
  | { t: 'var'; n: string }
  | { t: 'neg'; a: Node }
  | { t: 'sum'; xs: Node[] }
  | { t: 'prod'; xs: Node[] }
  | { t: 'pow'; a: Node; e: number }

export class ParseError extends Error {}

const SUP: Record<string, number> = { '²': 2, '³': 3 }

export function parse(src: string): Node {
  const s = src.replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/\[/g, '(').replace(/\]/g, ')')
  let i = 0
  if (!s) throw new ParseError('Escribe una respuesta primero.')

  const sum = (): Node => {
    const xs: Node[] = []
    let neg = false
    if (s[i] === '+' || s[i] === '-') neg = s[i++] === '-'
    for (;;) {
      const p = product()
      xs.push(neg ? { t: 'neg', a: p } : p)
      if (s[i] === '+' || s[i] === '-') neg = s[i++] === '-'
      else break
    }
    return xs.length === 1 ? xs[0] : { t: 'sum', xs }
  }
  const product = (): Node => {
    const xs: Node[] = [power()]
    while (i < s.length && s[i] !== ')' && s[i] !== '+' && s[i] !== '-') {
      if (s[i] === '*') i++
      xs.push(power())
    }
    return xs.length === 1 ? xs[0] : { t: 'prod', xs }
  }
  const power = (): Node => {
    let a = atom()
    for (;;) {
      if (s[i] in SUP) a = { t: 'pow', a, e: SUP[s[i++]] }
      else if (s[i] === '^') {
        i++
        const m = /^\d+/.exec(s.slice(i))
        if (!m) throw new ParseError('Después de ^ falta el exponente.')
        i += m[0].length
        const e = Number(m[0])
        if (e > 6) throw new ParseError('Ese exponente es demasiado grande para este ejercicio.')
        a = { t: 'pow', a, e }
      } else return a
    }
  }
  const atom = (): Node => {
    const c = s[i]
    if (c === undefined) throw new ParseError('Parece que la expresión quedó a medias.')
    if (c === '(') {
      i++
      if (s[i] === ')') throw new ParseError('Hay un paréntesis vacío.')
      const e = sum()
      if (s[i] !== ')') throw new ParseError('Falta cerrar un paréntesis.')
      i++
      return e
    }
    const m = /^\d+/.exec(s.slice(i))
    if (m) {
      i += m[0].length
      return { t: 'num', v: Number(m[0]) }
    }
    if (/[a-z]/i.test(c)) {
      i++
      return { t: 'var', n: c.toLowerCase() }
    }
    if (c === ')') throw new ParseError('Hay un paréntesis de más.')
    if (c === '+' || c === '-' || c === '*') throw new ParseError('Hay dos signos seguidos.')
    throw new ParseError(`No entiendo el símbolo «${c}».`)
  }

  const out = sum()
  if (i < s.length) throw new ParseError(s[i] === ')' ? 'Hay un paréntesis de más.' : 'Revisa cómo está escrita la expresión.')
  return out
}

export function toPoly(n: Node): Poly {
  switch (n.t) {
    case 'num':
      return num(n.v)
    case 'var':
      return mono(1, n.n)
    case 'neg':
      return scale(toPoly(n.a), -1)
    case 'sum':
      return add(...n.xs.map(toPoly))
    case 'prod':
      return mul(...n.xs.map(toPoly))
    case 'pow':
      return pow(toPoly(n.a), n.e)
  }
}

/** Factores de primer nivel, con las potencias repetidas. */
function factorsOf(n: Node): Poly[] {
  switch (n.t) {
    case 'neg':
      return [num(-1), ...factorsOf(n.a)]
    case 'prod':
      return n.xs.flatMap(factorsOf)
    case 'pow':
      return Array.from({ length: n.e }, () => factorsOf(n.a)).flat()
    default:
      return [toPoly(n)]
  }
}

const isMonomialNode = (n: Node): boolean =>
  n.t === 'num' ||
  n.t === 'var' ||
  (n.t === 'neg' && isMonomialNode(n.a)) ||
  (n.t === 'pow' && isMonomialNode(n.a)) ||
  (n.t === 'prod' && n.xs.every(isMonomialNode))

export type Verdict = 'ok' | 'distinto' | 'sin-desarrollar' | 'sin-simplificar' | 'sin-factorizar' | 'incompleto'

/** ¿La respuesta es la forma desarrollada y simplificada de target? */
export function checkExpanded(n: Node, target: Poly): Verdict {
  const p = toPoly(n)
  if (!eq(p, target)) return 'distinto'
  const ts = n.t === 'sum' ? n.xs : [n]
  if (!ts.every(isMonomialNode)) return 'sin-desarrollar'
  if (ts.length !== Math.max(1, target.size)) return 'sin-simplificar'
  // 2·3x cuenta como sin simplificar; 6x no
  const tidy = (m: Node): boolean => {
    const b = m.t === 'neg' ? m.a : m
    return b.t !== 'prod' || (b.xs.filter((x) => x.t === 'num').length <= 1 && new Set(letters(b)).size === letters(b).length)
  }
  return ts.every(tidy) ? 'ok' : 'sin-simplificar'
}
const letters = (n: Node): string[] =>
  n.t === 'var' ? [n.n] : n.t === 'pow' ? letters(n.a) : n.t === 'prod' ? n.xs.flatMap(letters) : []

/** ¿La respuesta está factorizada del todo? `expected` son los factores no monomios, primitivos. */
export function checkFactored(n: Node, target: Poly, expected: Poly[]): Verdict {
  if (!eq(toPoly(n), target)) return 'distinto'
  const fs = factorsOf(n)
  const big = fs.filter((f) => f.size > 1)
  if (big.length === 1 && fs.length === 1 && expected.length + (isPrimitive(target) ? 0 : 1) > 1) return 'sin-factorizar'
  if (big.some((f) => !isPrimitive(f))) return 'incompleto'
  const rest = [...expected]
  for (const f of big) {
    const k = rest.findIndex((e) => eq(e, f) || eq(scale(e, -1), f))
    if (k < 0) return 'incompleto'
    rest.splice(k, 1)
  }
  return rest.length ? 'incompleto' : 'ok'
}
