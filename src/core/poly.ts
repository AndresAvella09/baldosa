/**
 * Polinomios con coeficientes enteros en varias variables.
 * Cada monomio se guarda con sus letras ordenadas: x²y → "xxy", constante → "".
 */
export type Poly = ReadonlyMap<string, number>

export const mono = (coef: number, vars = ''): Poly => {
  const m = new Map<string, number>()
  if (coef !== 0) m.set([...vars].sort().join(''), coef)
  return m
}
export const num = (n: number) => mono(n)
export const ZERO: Poly = new Map()

export function add(...ps: Poly[]): Poly {
  const out = new Map<string, number>()
  for (const p of ps)
    for (const [k, c] of p) {
      const v = (out.get(k) ?? 0) + c
      if (v === 0) out.delete(k)
      else out.set(k, v)
    }
  return out
}
export const scale = (p: Poly, k: number): Poly =>
  k === 0 ? ZERO : new Map([...p].map(([m, c]) => [m, c * k]))
export const sub = (a: Poly, b: Poly) => add(a, scale(b, -1))

export function mul(...ps: Poly[]): Poly {
  return ps.reduce((a, b) => {
    const out = new Map<string, number>()
    for (const [ka, ca] of a)
      for (const [kb, cb] of b) {
        const k = [...(ka + kb)].sort().join('')
        const v = (out.get(k) ?? 0) + ca * cb
        if (v === 0) out.delete(k)
        else out.set(k, v)
      }
    return out
  }, num(1))
}
export const pow = (p: Poly, n: number): Poly => mul(...Array.from({ length: n }, () => p))

export const eq = (a: Poly, b: Poly) => a.size === b.size && [...a].every(([k, c]) => b.get(k) === c)

/** Binomio lineal m·x + n. */
export const lin = (m: number, n: number, v = 'x') => add(mono(m, v), num(n))
/** Cuadrático a·x² + b·x + c. */
export const quad = (a: number, b: number, c: number, v = 'x') => add(mono(a, v + v), mono(b, v), num(c))

export const coef = (p: Poly, vars = '') => p.get(vars) ?? 0

export function evaluate(p: Poly, at: Record<string, number>): number {
  let s = 0
  for (const [k, c] of p) s += [...k].reduce((acc, v) => acc * at[v], c)
  return s
}

/** Mayor grado primero; a igual grado, orden alfabético (a², ab, b²). */
export const terms = (p: Poly) =>
  [...p].sort(([a], [b]) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0))

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))
/** Máximo entero que divide a todos los coeficientes. */
export const content = (p: Poly) => [...p.values()].reduce((g, c) => gcd(g, c), 0)
/** Letras que aparecen en todos los términos (con su exponente común). */
export function commonVars(p: Poly): string {
  const keys = [...p.keys()]
  if (!keys.length) return ''
  let out = ''
  for (const v of new Set(keys[0])) {
    const e = Math.min(...keys.map((k) => [...k].filter((c) => c === v).length))
    out += v.repeat(e)
  }
  return [...out].sort().join('')
}
/** Un factor es primitivo si ya no se le puede sacar factor común. */
export const isPrimitive = (p: Poly) => content(p) === 1 && commonVars(p) === ''

export const varsTex = (k: string) =>
  [...new Set(k)]
    .map((v) => {
      const e = [...k].filter((c) => c === v).length
      return e === 1 ? v : `${v}^{${e}}`
    })
    .join('')

export const monoTex = (c: number, k: string) => {
  if (k === '') return String(c)
  const head = c === 1 ? '' : c === -1 ? '-' : String(c)
  return head + varsTex(k)
}

/** Color según la dimensión del término: área (a), franja (ab) o unidades (b). */
const tone = (k: string) => (k.length >= 2 ? 'A' : k.length === 1 ? 'AB' : 'B')

export function tex(p: Poly, opts: { color?: boolean } = {}): string {
  const ts = terms(p)
  if (!ts.length) return '0'
  return ts
    .map(([k, c], i) => {
      const body = monoTex(Math.abs(c), k)
      const shown = opts.color ? `\\${c < 0 ? 'N' : tone(k)}{${body}}` : body
      const sign = c < 0 ? '-' : i === 0 ? '' : '+'
      return sign + shown
    })
    .join('')
}

/** Producto de factores en LaTeX; junta los repetidos como potencia. */
export function productTex(factors: Poly[], lead: Poly = num(1)): string {
  const groups: { p: Poly; n: number }[] = []
  for (const f of factors) {
    const g = groups.find((x) => eq(x.p, f))
    if (g) g.n++
    else groups.push({ p: f, n: 1 })
  }
  let head = ''
  if (!eq(lead, num(1))) head = eq(lead, num(-1)) ? '-' : lead.size > 1 ? `(${tex(lead)})` : tex(lead)
  return (
    head +
    groups
      .map(({ p, n }) => {
        const body = p.size > 1 ? `(${tex(p)})` : tex(p)
        return n > 1 ? `${body}^{${n}}` : body
      })
      .join('')
  )
}
