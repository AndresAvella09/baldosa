import type { Answer, Exercise, Hint } from '@/core/exercise'
import { factorQuadratic, gcdOf, isSquare, sumProduct } from '@/core/factor'
import { add, eq, lin, mono, monoTex, mul, num, pow, productTex, quad, scale, tex, type Poly } from '@/core/poly'
import type { Rng } from '@/core/rng'
import type { Level } from '@/core/store'
import { areaOf, numbersArea, type Term } from '@/figures/spec'
import type { Skill } from '../types'

/** Paréntesis solo si hace falta: 3·4, pero 3·(−4). */
const pr = (n: number) => (n < 0 ? `(${n})` : String(n))
/** Cuadrado de un término: x^2, 5^2, (3x)^2, (-4)^2. */
const sq = (t: string) => (t.length === 1 || /^\d+$/.test(t) ? `${t}^2` : `(${t})^2`)
const sg = (n: number) => (n < 0 ? String(n) : `+${n}`)
/** Coeficiente con signo delante de x: +x, −x, +3x. */
const sx = (n: number, v = 'x') => (n < 0 ? '' : '+') + monoTex(n, v)
const T = (ts: Term[]) => ts.map(([c, k], i) => (i && c > 0 ? '+' : '') + monoTex(c, k)).join('')
const expand = (poly: Poly): Answer => ({ type: 'expand', poly })
const factor = (poly: Poly, factors: Poly[]): Answer => ({ type: 'factor', poly, factors })
type Options = Extract<Answer, { type: 'choice' }>['options']
/** Mezcla opciones y descarta las que coincidan por casualidad. */
const choice = (rng: Rng, opts: Options): Answer => {
  const seen = new Set<string>()
  const uniq = [...opts].sort((a, b) => Number(!!b.ok) - Number(!!a.ok)).filter((o) => !seen.has(o.label) && seen.add(o.label))
  return { type: 'choice', options: rng.shuffle(uniq) }
}

/* ───────────── 1. Variables ───────────── */
function variable(rng: Rng, level: Level): Exercise {
  if (rng.chance(0.5)) {
    const x = rng.int(level === 1 ? 2 : 3, level === 1 ? 6 : 9)
    if (level === 3) {
      const b = rng.signed(1, 4)
      const c = rng.signed(1, 9)
      const p = quad(1, b, c)
      const value = x * x + b * x + c
      return {
        ask: `¿Cuánto vale si $x=${x}$?`, tex: tex(p), vars: '', answer: { type: 'number', value }, solution: String(value),
        because: `$${x}^2${sg(b)}\\cdot ${x}${sg(c)}=${x * x}${sg(b * x)}${sg(c)}=${value}$`,
        hints: [
          { text: `$x^2$ es el área de un cuadrado de lado $${x}$: $${x}\\cdot ${x}$.` },
          { text: `Cambia cada $x$ por $${x}$ y respeta los signos: $${x}^2${sg(b)}\\cdot ${x}${sg(c)}$.` },
          { text: `Primero los productos: $${x * x}${sg(b * x)}${sg(c)}$. Ya solo queda sumar y restar.` },
        ],
        traps: [{ poly: num(2 * x + b * x + c), why: `$x^2$ es $${x}\\cdot ${x}=${x * x}$, no $${x}\\cdot2$.` }],
      }
    }
    const m = rng.int(2, level === 1 ? 4 : 7)
    const n = level === 1 ? rng.int(1, 6) : rng.signed(1, 9)
    const value = m * x + n
    return {
      ask: `¿Cuánto vale si $x=${x}$?`, tex: tex(lin(m, n)), vars: '', answer: { type: 'number', value }, solution: String(value),
      because: `$${m}\\cdot ${x}${sg(n)}=${m * x}${sg(n)}=${value}$`,
      hints: [
        { text: `$${m}x$ son ${m} baldosas de largo $x$ puestas en fila. Significa $${m}\\cdot x$.`, fig: n > 0 ? { type: 'bars', x, coef: m, units: n } : undefined },
        { text: `Cambia la $x$ por $${x}$: $${m}\\cdot ${x}${sg(n)}$.` },
        { text: `$${m}\\cdot ${x}=${m * x}$. Ahora ${n > 0 ? 'suma' : 'resta'} $${Math.abs(n)}$.` },
      ],
      traps: [
        { poly: num(Number(`${m}${x}`) + n), why: `$${m}x$ no es el número $${m}${x}$: entre el $${m}$ y la $x$ hay una multiplicación escondida.` },
        { poly: num(m + x + n), why: `$${m}x$ es $${m}$ **por** $x$, no $${m}$ más $x$.` },
        { poly: num(m * (x + n)), why: `Solo la $x$ se multiplica por $${m}$. El $${sg(n)}$ va aparte.` },
      ],
    }
  }
  const m = level === 1 ? 1 : rng.int(2, level === 2 ? 3 : 4)
  const k = level === 3 ? rng.int(1, m - 1) : 0
  const x = rng.int(level === 1 ? 2 : 1, m >= 3 ? 4 : level === 1 ? 9 : 5)
  const n = rng.int(1, 5)
  const c = (m - k) * x + n
  const d = m - k
  return {
    ask: '¿Cuánto pesa $x$ para que la balanza quede en equilibrio?',
    tex: `${tex(lin(m, n))}=${k ? tex(lin(k, c)) : c}`, vars: '', answer: { type: 'number', value: x }, solution: `x=${x}`,
    because: `Con $x=${x}$ los dos lados pesan $${m * x + n}$.`,
    hints: [
      { text: 'Una balanza sigue en equilibrio si quitas **lo mismo** de los dos platos.', fig: { type: 'balance', L: { x: m, u: n }, R: { x: k, u: c }, val: x } },
      { text: `Quita ${k ? `$${monoTex(k, 'x')}$ y ` : ''}$${n}$ ${n === 1 ? 'unidad' : 'unidades'} de cada lado. Queda $${monoTex(d, 'x')}=${c - n}$.`, fig: { type: 'balance', L: { x: d, u: 0 }, R: { x: 0, u: c - n }, val: x } },
      d > 1 ? { text: `Reparte $${c - n}$ en ${d} partes iguales: cada $x$ se lleva una.` } : { text: `La $x$ quedó sola: pesa lo que haya en el otro plato, $${c}-${n}$.` },
    ],
    traps: [
      { poly: num(c - n), why: d > 1 ? `Eso pesan las ${d} equis juntas. Falta repartir entre ${d}.` : '' },
      { poly: num(c + n), why: `Para dejar sola a la $x$ hay que **quitar** $${n}$ de los dos platos, no ponerlos.` },
    ].filter((t) => t.why && !eq(t.poly, num(x))),
  }
}

/* ───────────── 2. Términos semejantes ───────────── */
function semejantes(rng: Rng, level: Level): Exercise {
  const kinds = level === 1 ? ['x', ''] : level === 2 ? ['xx', 'x', ''] : rng.pick([['xx', 'x', ''], ['x', 'y', '']])
  const N = level === 1 ? 4 : level === 2 ? 5 : 6
  let ts: Term[]
  let p: Poly
  do {
    const bag = [...kinds, ...kinds, ...kinds].slice(0, N)
    ts = rng.shuffle(bag.map((k): Term => [level === 1 ? rng.int(1, 6) : rng.signed(1, level === 2 ? 7 : 9), k]))
    p = add(...ts.map(([c, k]) => mono(c, k)))
  } while (p.size < 2 || ts[0][0] < 0)
  const grp = kinds
    .map((k) => ts.filter((t) => t[1] === k))
    .filter((g) => g.length)
    .map((g) => {
      const body = T(g)
      const c = g[0][1].length >= 2 ? 'A' : g[0][1] === 'y' ? 'N' : g[0][1] ? 'AB' : 'B'
      return `\\${c === 'N' ? 'A' : c}{(${body})}`
    })
  const big = ts.reduce((a, [c]) => a + c, 0)
  return {
    ask: 'Junta los términos semejantes.', tex: T(ts), vars: kinds.includes('y') ? 'xy' : 'x', answer: expand(p), solution: tex(p, { color: kinds.includes('xx') || level === 1 }),
    because: 'Cada forma se cuenta con las de su misma forma; las demás esperan aparte.',
    hints: [
      { text: `Hay ${kinds.length === 2 ? 'dos' : 'tres'} formas distintas de baldosa: ${kinds.map((k) => (k ? `$${monoTex(1, k)}$` : 'números sueltos')).join(', ')}.` },
      { text: `Ponlas por montones: $${grp.join('+')}$` },
      { text: `Cuenta el primer montón: $${T(ts.filter((t) => t[1] === kinds[0]))}=${monoTex(p.get(kinds[0]) ?? 0, kinds[0]).replace(/^0.*/, '0')}$. Haz lo mismo con los demás.` },
    ],
    traps: level === 1 ? [{ poly: mono(big, 'x'), why: 'Juntaste todo en un solo montón. Una tira de largo $x$ y una unidad no tienen la misma forma.' }] : undefined,
  }
}

/* ───────────── 3. Distribuir ───────────── */
function distribuir(rng: Rng, level: Level): Exercise {
  if (level === 1 || (level === 2 && rng.chance(0.4))) {
    const k = rng.int(2, level === 1 ? 6 : 8)
    const withX = rng.chance(level === 1 ? 0.35 : 0.6)
    const out: Term = withX ? [level === 1 ? 1 : rng.int(1, 4), 'x'] : [k, '']
    const m = level === 1 ? 1 : rng.int(1, 4)
    const n = level === 1 ? rng.int(1, 9) : rng.signed(1, 9)
    const inside: Term[] = [[m, 'x'], [n, '']]
    const p = mul(mono(...out), lin(m, n))
    const o = monoTex(...out)
    return {
      ask: 'Desarrolla el producto.', tex: `${o}(${tex(lin(m, n))})`, vars: 'x', answer: expand(p), solution: tex(p),
      because: 'El rectángulo completo es la suma de sus dos partes.',
      hints: [
        { text: `Dibuja un rectángulo de alto $${o}$ y ancho $${tex(lin(m, n))}$. ¿Qué área tiene cada parte?`, fig: { type: 'area', spec: areaOf([out], inside, { hidden: [[true, true]] }) } },
        { text: `La primera parte mide $${o}\\cdot ${monoTex(m, 'x')}=${monoTex(out[0] * m, out[1] + 'x')}$.`, fig: { type: 'area', spec: areaOf([out], inside, { hidden: [[false, true]] }) } },
        { text: `La segunda mide $${o}\\cdot ${pr(n)}=${monoTex(out[0] * n, out[1])}$. Súmalas.`, fig: { type: 'area', spec: areaOf([out], inside) } },
      ],
      traps: [{ poly: add(mul(mono(...out), mono(m, 'x')), num(n)), why: `El $${o}$ multiplica a **todo** el paréntesis: también al $${n}$.` }],
    }
  }
  const m = level === 2 ? 1 : rng.int(2, 4)
  const p = level === 2 ? rng.int(1, 7) : rng.signed(1, 6)
  const q = level === 2 ? rng.int(1, 7) : rng.signed(1, 6)
  const poly = mul(lin(m, p), lin(1, q))
  const cols: Term[] = [[m, 'x'], [p, '']]
  const rows: Term[] = [[1, 'x'], [q, '']]
  return {
    ask: 'Desarrolla el producto y junta lo semejante.', tex: `(${tex(lin(m, p))})(${tex(lin(1, q))})`, vars: 'x', answer: expand(poly), solution: tex(poly),
    because: `Son cuatro rectángulos: $${monoTex(m, 'xx')}${sx(p)}${sx(m * q)}${sg(p * q)}$.`,
    hints: [
      { text: 'Dos sumas que se multiplican forman un rectángulo de **cuatro** partes.', fig: { type: 'area', spec: areaOf(rows, cols, { hidden: [[true, true], [true, true]] }) } },
      { text: 'Las esquinas principales ya están. Faltan las dos franjas.', fig: { type: 'area', spec: areaOf(rows, cols, { hidden: [[false, true], [true, false]] }) } },
      { text: `Las franjas son semejantes: $${monoTex(p, 'x')}${sx(m * q)}=${monoTex(p + m * q, 'x').replace(/^0x$/, '0')}$.`, fig: { type: 'area', spec: areaOf(rows, cols) } },
    ],
    traps: [{ poly: quad(m, 0, p * q), why: 'Multiplicaste primero por primero y último por último. Faltan las dos franjas del medio.' }],
  }
}

/* ───────────── 4. Cuadrado de un binomio ───────────── */
function mentalSquare(rng: Rng, level: Level): Exercise {
  const base = level === 1 ? rng.pick([10, 20]) : level === 2 ? rng.pick([20, 30, 40, 50]) : rng.pick([50, 60, 70, 80, 90, 100])
  const b = level === 1 ? rng.int(1, 3) : rng.signed(1, level === 2 ? 2 : 3)
  const n = base + b
  const value = n * n
  const body = `${base}^2${sg(2 * base * b)}${sg(b * b)}`
  return {
    ask: 'Calcúlalo con la cabeza, sin multiplicar en vertical.', tex: `${n}^2`, vars: '', answer: { type: 'number', value }, solution: String(value),
    because: `$${n}^2=(${base}${sg(b)})^2=${base * base}${sg(2 * base * b)}+${b * b}=${value}$`,
    hints: [
      { text: `$${n}$ está pegadito a un número redondo: $${n}=${base}${sg(b)}$.` },
      { text: `Es un cuadrado de lado $${base}${sg(b)}$. Mira sus cuatro partes.`, fig: { type: 'area', spec: numbersArea([base, b], [base, b], [[false, true], [true, false]]) } },
      { text: `Solo falta sumar: $${body}$.`, fig: { type: 'area', spec: numbersArea([base, b], [base, b]) } },
    ],
    traps: [
      { poly: num(base * base + b * b), why: `Ese es $${base}^2+${b * b}$. Faltan las dos franjas de $${base}\\cdot ${pr(b)}$.` },
      { poly: num(base * base + base * b + b * b), why: 'Contaste una sola franja, y son dos.' },
    ],
  }
}
function binomio(rng: Rng, level: Level): Exercise {
  if (rng.chance(0.3)) return mentalSquare(rng, level)
  const m = level === 3 ? rng.int(2, 5) : 1
  const n = (level === 1 ? 1 : rng.pick([1, -1, -1])) * rng.int(level === 1 ? 2 : 1, level === 1 ? 7 : 9)
  const two = level === 3 && rng.chance(0.4)
  const B: Term = two ? [Math.max(-5, Math.min(5, n)), 'y'] : [n, '']
  const A: Term = [m, 'x']
  const side = add(mono(...A), mono(...B))
  const p = pow(side, 2)
  const [a, b] = [monoTex(...A), monoTex(...B)]
  const mid = mul(mono(2), mono(...A), mono(...B))
  const wrong: NonNullable<Exercise['traps']> = [
    { poly: add(pow(mono(...A), 2), pow(mono(...B), 2)), why: 'Faltan las dos franjas del medio: en el dibujo quedarían dos huecos.' },
    { poly: add(pow(mono(...A), 2), mul(mono(...A), mono(...B)), pow(mono(...B), 2)), why: 'Contaste una franja, pero hay dos iguales: una a la derecha y otra abajo.' },
    { poly: add(pow(mono(...A), 2), mid, scale(pow(mono(...B), 2), -1)), why: `El último término es un cuadrado, $${sq(b)}$, y todo cuadrado es positivo.` },
  ]
  if (m > 1) wrong.push({ poly: add(mono(m, 'xx'), mid, pow(mono(...B), 2)), why: `El lado es $${a}$, así que el cuadrado grande es $(${a})^2=${monoTex(m * m, 'xx')}$.` })
  const T2 = [A, B]
  const hints: Hint[] = [
    { text: `Es un cuadrado de lado $${tex(side)}$. Tiene cuatro partes.`, fig: { type: 'area', spec: areaOf(T2, T2, { hidden: [[true, true], [true, true]], byPos: true }) } },
    { text: `Los dos cuadrados de la diagonal son $${sq(a)}$ y $${sq(b)}$.`, fig: { type: 'area', spec: areaOf(T2, T2, { hidden: [[false, true], [true, false]], byPos: true }) } },
    { text: `Cada franja mide $${tex(mul(mono(...A), mono(...B)))}$, y hay dos: $${tex(mid)}$.`, fig: { type: 'area', spec: areaOf(T2, T2, { byPos: true }) } },
  ]
  const base = { tex: `(${tex(side)})^2`, vars: two ? 'xy' : 'x', solution: tex(p), because: `Cuadrado del primero, doble producto y cuadrado del segundo: $${tex(p)}$.`, hints }
  if (level === 1 && rng.chance(0.4))
    return {
      ...base, ask: '¿Cuál es su desarrollo?',
      answer: choice(rng, [{ label: tex(p), ok: true, why: 'Un cuadrado grande, dos franjas iguales y un cuadrado pequeño.' }, ...wrong.slice(0, 2).map((w) => ({ label: tex(w.poly), why: w.why }))]),
    }
  return { ...base, ask: 'Desarrolla el cuadrado.', answer: expand(p), traps: wrong }
}

/* ───────────── 5. Suma por diferencia ───────────── */
function conjugados(rng: Rng, level: Level): Exercise {
  if (level > 1 && rng.chance(0.4)) {
    const base = level === 2 ? rng.pick([10, 20, 30]) : rng.pick([40, 50, 60, 100])
    const b = rng.int(1, level === 2 ? 2 : 4)
    const value = base * base - b * b
    return {
      ask: 'Busca el atajo y calcúlalo con la cabeza.', tex: `${base - b}\\cdot ${base + b}`, vars: '', answer: { type: 'number', value }, solution: String(value),
      because: `$(${base}-${b})(${base}+${b})=${base}^2-${b}^2=${base * base}-${b * b}=${value}$`,
      hints: [
        { text: `Los dos números están a la misma distancia de $${base}$.` },
        { text: `Escríbelos así: $(${base}-${b})(${base}+${b})$.` },
        { text: `Las franjas se cancelan y queda $${base}^2-${b}^2$.`, fig: { type: 'area', spec: numbersArea([base, -b], [base, b]) } },
      ],
      traps: [
        { poly: num(base * base + b * b), why: `Casi: la esquina $${b * b}$ se **resta**.` },
        { poly: num(base * base), why: `Muy cerca. A $${base}^2$ le falta quitarle la esquinita $${b}^2$.` },
      ],
    }
  }
  const m = level === 1 ? 1 : rng.int(2, 5)
  const n = rng.int(level === 1 ? 1 : 1, 9)
  const two = level === 3 && rng.chance(0.5)
  const A: Term = [m, 'x']
  const B: Term = two ? [Math.min(n, 5), 'y'] : [n, '']
  const plus = add(mono(...A), mono(...B))
  const minus = add(mono(...A), scale(mono(...B), -1))
  const p = mul(plus, minus)
  const rows: Term[] = [A, [-B[0], B[1]]]
  const order = rng.chance(0.5) ? [plus, minus] : [minus, plus]
  const mid = mul(mono(...A), mono(...B))
  return {
    ask: 'Desarrolla el producto.', tex: order.map((f) => `(${tex(f)})`).join(''), vars: two ? 'xy' : 'x', answer: expand(p), solution: tex(p),
    because: 'Las dos franjas son iguales y de signo contrario: se cancelan.',
    hints: [
      { text: 'Dos factores casi gemelos: solo cambia el signo del medio.', fig: { type: 'area', spec: areaOf(rows, [A, B], { byPos: true, hidden: [[true, true], [true, true]] }) } },
      { text: `Mira las franjas: una es $${tex(mid)}$ y la otra $-${tex(mid)}$. ¿Cuánto suman?`, fig: { type: 'area', spec: areaOf(rows, [A, B], { byPos: true, hidden: [[true, false], [false, true]] }) } },
      { text: 'Quedan solo los dos cuadrados, el segundo restando.', fig: { type: 'area', spec: areaOf(rows, [A, B], { byPos: true }) } },
    ],
    traps: [
      { poly: add(pow(mono(...A), 2), pow(mono(...B), 2)), why: `$+${monoTex(...B)}$ por $-${monoTex(...B)}$ da negativo: el segundo cuadrado se resta.` },
      { poly: add(p, scale(mid, 2)), why: 'Las franjas tienen signos contrarios, así que se cancelan en vez de sumarse.' },
      { poly: add(p, scale(mid, -2)), why: 'Las franjas tienen signos contrarios, así que se cancelan.' },
      { poly: add(mono(m, 'xx'), scale(pow(mono(...B), 2), -1)), why: `El cuadrado grande tiene lado $${monoTex(...A)}$: su área es $${monoTex(m * m, 'xx')}$.` },
    ].filter((t) => !eq(t.poly, p)),
  }
}

/* ───────────── 6. Factor común ───────────── */
function comun(rng: Rng, level: Level): Exercise {
  let lead: Term
  let inner: Term[]
  for (;;) {
    if (level === 1) {
      lead = rng.chance(0.55) ? [rng.int(2, 6), ''] : [1, 'x']
      inner = [[1, 'x'], [rng.int(1, 8), '']]
    } else if (level === 2) {
      lead = [rng.int(2, 6), 'x']
      inner = [[rng.int(1, 4), 'x'], [rng.signed(1, 7), '']]
    } else {
      lead = rng.pick<Term>([[rng.int(2, 5), 'x'], [rng.int(2, 5), 'xy'], [rng.int(2, 4), 'xx']])
      inner = lead[1] === 'xy' ? [[rng.int(1, 4), 'x'], [rng.signed(1, 5), 'y'], ...(rng.chance(0.5) ? [[rng.signed(1, 5), ''] as Term] : [])] : [[rng.int(1, 3), 'xx'], [rng.signed(1, 5), 'x'], [rng.signed(1, 7), '']]
    }
    if (gcdOf(inner.map((t) => t[0])) === 1) break
  }
  const f = add(...inner.map((t) => mono(...t)))
  const L = mono(...lead)
  const p = mul(L, f)
  const o = monoTex(...lead)
  const many = inner.map(() => true)
  const fig = (hideRow: boolean, hideCols: boolean[]) => ({ type: 'area' as const, spec: areaOf([lead], inner, { hideRows: [hideRow], hideCols }) })
  return {
    ask: 'Saca el factor común más grande.', tex: tex(p), vars: p.size && [...p.keys()].some((k) => k.includes('y')) ? 'xy' : 'x', answer: factor(p, [f]), solution: productTex([f], L),
    because: `$${o}$ cabe en todos los términos, y dentro del paréntesis ya no queda nada en común.`,
    hints: [
      { text: 'Son áreas de rectángulos pegados con el **mismo alto**. ¿Cuál es el alto más grande que sirve para todos?', fig: fig(true, many) },
      {
        text: lead[1] === '' ? `Mira los números: ¿cuál es el mayor que divide a todos?` : lead[0] === 1 ? 'Mira las letras: ¿qué letra aparece en todos los términos?' : 'Busca por separado: el mayor número que divide a todos y las letras que aparecen en todos.',
      },
      { text: `El alto común es $${o}$. Ahora pregunta: ¿por cuánto multiplico $${o}$ para llegar a cada área?`, fig: fig(false, many) },
    ],
    traps: [{ poly: mul(L, add(mono(...inner[0]), ...inner.slice(1).map((t) => mul(mono(...t), L)))), why: `También hay que dividir los demás términos entre $${o}$, no solo el primero.` }].filter((t) => !eq(t.poly, p)),
  }
}

/* ───────────── 7. Diferencia de cuadrados ───────────── */
function difCuadrados(rng: Rng, level: Level): Exercise {
  let A: Term = [1, 'x']
  let B: Term = [rng.int(1, 9), '']
  let k = 1
  if (level === 2) {
    do {
      A = [rng.int(1, 6), 'x']
      B = [rng.int(1, 9), '']
    } while (gcdOf([A[0], B[0]]) !== 1 || (A[0] === 1 && B[0] === 1))
    if (rng.chance(0.25)) [A, B] = [[rng.int(2, 10), ''], [1, 'x']]
  }
  if (level === 3) {
    const kind = rng.int(0, 2)
    if (kind === 0) {
      k = rng.int(2, 5)
      B = [rng.int(1, 7), '']
    } else if (kind === 1) {
      do {
        A = [rng.int(1, 6), 'x']
        B = [rng.int(1, 7), 'y']
      } while (gcdOf([A[0], B[0]]) !== 1)
    } else {
      const r = rng.int(1, 3)
      const p = add(mono(1, 'xxxx'), num(-(r ** 4)))
      const fs = [quad(1, 0, r * r), lin(1, r), lin(1, -r)]
      return {
        ask: 'Factoriza del todo. Ojo: el truco se puede usar más de una vez.', tex: tex(p), vars: 'x', answer: factor(p, fs), solution: productTex(fs),
        because: `$x^4$ es el cuadrado de $x^2$. Sale $(x^2+${r * r})(x^2-${r * r})$, y el segundo vuelve a ser diferencia de cuadrados.`,
        hints: [
          { text: '$x^4=(x^2)^2$. Entonces también es un cuadrado menos otro cuadrado.' },
          { text: `Primera pasada: $(x^2+${r * r})(x^2-${r * r})$.` },
          { text: `¿Ves que $x^2-${r * r}$ es otra diferencia de cuadrados? Pártela también.` },
        ],
      }
    }
  }
  const a = mono(...A)
  const b = mono(...B)
  const fs = [add(a, b), add(a, scale(b, -1))]
  const p = scale(mul(...fs), k)
  const inner = mul(...fs)
  const [ta, tb] = [tex(a), tex(b)]
  const hints: Hint[] = []
  if (k > 1) hints.push({ text: `Antes de nada, saca el factor común: $${k}(${tex(inner)})$.` })
  hints.push({ text: `¿Qué cantidad al cuadrado da $${tex(pow(a, 2))}$? ¿Y cuál da $${tex(pow(b, 2))}$?` })
  hints.push({ text: `Son $${sq(ta)}$ y $${sq(tb)}$. Al cortar la esquina y acomodar, queda un rectángulo.`, fig: { type: 'area', spec: areaOf([A, [-B[0], B[1]]], [A, B], { byPos: true, hideCols: [false, true], hideRows: [false, true] }) } })
  if (k === 1) hints.push({ text: `Un lado es la suma y el otro la diferencia de $${ta}$ y $${tb}$.` })
  const flip = A[1] === '' // 100 − x²: se escribe con el número primero
  return {
    ask: k > 1 ? 'Factoriza del todo.' : 'Factoriza.', tex: flip ? `${A[0] ** 2}-x^2` : tex(p), vars: B[1] === 'y' ? 'xy' : 'x', answer: factor(p, fs), solution: flip ? `(${A[0]}+x)(${A[0]}-x)` : productTex(fs, num(k)),
    because: `$${tex(pow(a, 2))}$ es el cuadrado de $${ta}$ y $${tex(pow(b, 2))}$ es el de $${tb}$: suma por diferencia.`, hints,
    traps: [
      { poly: scale(pow(fs[1], 2), k), why: `Ese es $(${tex(fs[1])})^2$, que tiene término del medio. Aquí un factor lleva $+$ y el otro $-$.` },
      { poly: scale(pow(fs[0], 2), k), why: 'Con los dos signos iguales aparecerían franjas en el medio. Uno lleva $+$ y el otro $-$.' },
    ],
  }
}

/* ───────────── 8. Trinomio cuadrado perfecto ───────────── */
function perfecto(rng: Rng, level: Level): Exercise {
  if (level < 3 && rng.chance(0.35)) {
    const h = rng.int(2, level === 1 ? 6 : 10)
    const s = level === 1 ? 1 : rng.pick([1, -1])
    const value = h * h
    return {
      ask: '¿Qué número completa el cuadrado?', tex: `x^2${sx(2 * h * s)}+\\,\\boxed{?}`, vars: '', answer: { type: 'number', value }, solution: String(value),
      because: `La mitad de $${2 * h}$ es $${h}$, y la esquina mide $${h}\\cdot ${h}=${value}$.`,
      hints: [
        { text: `Reparte las $${2 * h}$ franjas: la mitad a la derecha y la mitad abajo.`, fig: { type: 'quad', p: h * s, q: h * s, c: 0, extent: h } },
        { text: `La esquina vacía es un cuadrado de lado $${h}$.` },
        { text: `Mitad y al cuadrado: $(${2 * h}\\div2)^2$.` },
      ],
      traps: [
        { poly: num(h), why: `$${h}$ es el lado de la esquina. ¿Y su área?` },
        { poly: num(2 * h), why: `Ese es el número de franjas. La esquina tiene lado $${h}$.` },
        { poly: num(4 * h * h), why: 'Primero la mitad y después al cuadrado.' },
      ].filter((t) => !eq(t.poly, num(value))),
    }
  }
  let m = 1
  let n: number
  let k = 1
  do {
    n = rng.int(1, level === 1 ? 8 : 9) * (level === 1 ? 1 : rng.pick([1, -1]))
    if (level === 3) m = rng.int(1, 5)
  } while (gcdOf([m, n]) !== 1 || (level === 3 && m === 1 && Math.abs(n) === 1))
  if (level === 3 && m === 1) k = rng.int(2, 4)
  const f = lin(m, n)
  const inner = pow(f, 2)
  const p = scale(inner, k)
  const mx = monoTex(m, 'x')
  const half = Math.abs(m * n)
  return {
    ask: k > 1 ? 'Factoriza del todo.' : 'Factoriza.', tex: tex(p), vars: 'x', answer: factor(p, [f, f]), solution: productTex([f, f], num(k)),
    because: `Los extremos son $${sq(mx)}$ y $${Math.abs(n)}^2$, y el del medio es el doble de $${mx}\\cdot ${Math.abs(n)}$.`,
    hints: [
      k > 1 ? { text: `Saca primero el factor común: $${k}(${tex(inner)})$.` } : { text: `Mira los extremos: ¿de qué son cuadrados $${monoTex(m * m, 'xx')}$ y $${n * n}$?` },
      { text: `Serían $${mx}$ y $${Math.abs(n)}$. Comprueba el medio: dos franjas de $${monoTex(half, 'x')}$ dan $${monoTex(2 * half, 'x')}$.`, fig: m === 1 ? { type: 'quad', p: n, q: n, c: n * n, extent: Math.abs(n) } : { type: 'area', spec: areaOf([[m, 'x'], [n, '']], [[m, 'x'], [n, '']]) } },
      { text: `Encaja en un cuadrado. El signo del lado es el mismo del término del medio: $${n < 0 ? '-' : '+'}$.` },
    ],
    traps: [
      { poly: scale(pow(lin(m, -n), 2), k), why: 'El cuadrado es ese, pero revisa el signo: es el mismo del término del medio.' },
      { poly: scale(mul(lin(m, n), lin(m, -n)), k), why: 'Suma por diferencia no deja término en el medio, y aquí sí hay.' },
    ],
  }
}

/* ───────────── 9. x² + bx + c ───────────── */
function trinomio(rng: Rng, level: Level): Exercise {
  let p: number
  let q: number
  do {
    p = level === 1 ? rng.int(1, 6) : rng.signed(1, level === 2 ? 7 : 9)
    q = level === 1 ? rng.int(1, 7) : rng.signed(1, level === 2 ? 7 : 10)
  } while (p === q || p === -q || (level > 1 && p > 0 && q > 0))
  const k = level === 3 && rng.chance(0.35) ? rng.int(2, 4) : 1
  const fs = [lin(1, Math.max(p, q)), lin(1, Math.min(p, q))]
  const inner = mul(...fs)
  const poly = scale(inner, k)
  const [b, c] = [p + q, p * q]
  const clue = c > 0 ? (b > 0 ? 'los dos son positivos' : 'los dos son negativos') : 'uno es positivo y el otro negativo'
  const small = Math.abs(p) <= 8 && Math.abs(q) <= 8
  return {
    ask: k > 1 ? 'Factoriza del todo.' : 'Factoriza.', tex: tex(poly), vars: 'x', answer: factor(poly, fs), solution: productTex(fs, num(k)),
    because: `$${Math.max(p, q)}${sg(Math.min(p, q))}=${b}$ y $${Math.max(p, q)}\\cdot ${pr(Math.min(p, q))}=${c}$.`,
    hints: [
      { text: `${k > 1 ? `Saca primero el $${k}$: queda $${tex(inner)}$. ` : ''}Busca dos números que **sumen** $${b}$ y **multiplicados** den $${c}$.` },
      { text: `Como el producto es ${c > 0 ? 'positivo' : 'negativo'}${c > 0 ? ` y la suma ${b > 0 ? 'positiva' : 'negativa'}` : ''}, ${clue}. Estas son las parejas:`, fig: { type: 'pairs', product: c, sum: b, reveal: false } },
      { text: 'Esta pareja hace que el rectángulo cierre justo:', fig: small ? { type: 'quad', p: Math.max(p, q), q: Math.min(p, q), c, extent: Math.max(Math.abs(p), Math.abs(q)) } : { type: 'pairs', product: c, sum: b, reveal: true } },
    ],
    traps: [
      { poly: scale(mul(lin(1, -p), lin(1, -q)), k), why: `Los números son esos, pero con los signos cambiados: deben sumar $${b}$.` },
    ],
  }
}

/* ───────────── 10. ax² + bx + c ───────────── */
function trinomioA(rng: Rng, level: Level): Exercise {
  let m: number, n: number, p: number, q: number
  do {
    m = level === 1 ? rng.pick([2, 3]) : level === 2 ? rng.pick([2, 3, 5]) : rng.int(2, 4)
    p = level === 3 ? rng.int(2, 3) : 1
    n = level === 1 ? rng.int(1, 5) : rng.signed(1, 5)
    q = level === 1 ? rng.int(1, 4) : rng.signed(1, 5)
  } while (gcdOf([m, n]) !== 1 || gcdOf([p, q]) !== 1 || (m === p && Math.abs(n) === Math.abs(q)) || m * q + n * p === 0 || (level > 1 && n > 0 && q > 0))
  const fs = [lin(m, n), lin(p, q)]
  const poly = mul(...fs)
  const [a, b, c] = [m * p, m * q + n * p, n * q]
  const ac = a * c
  const [u, v] = sumProduct(b, ac)!
  const rows: Term[] = [[p, 'x'], [q, '']]
  const cols: Term[] = [[m, 'x'], [n, '']]
  return {
    ask: 'Factoriza.', tex: tex(poly), vars: 'x', answer: factor(poly, fs), solution: productTex(fs),
    because: `$${b}$ se parte en $${u}$ y $${v}$, porque $${u}\\cdot ${pr(v)}=${a}\\cdot ${pr(c)}=${ac}$.`,
    hints: [
      { text: `Las diagonales del rectángulo multiplican lo mismo. Calcula $${a}\\cdot ${pr(c)}=${ac}$.`, fig: { type: 'area', spec: areaOf(rows, cols, { hidden: [[false, true], [true, false]], hideCols: [true, true], hideRows: [true, true] }) } },
      { text: `Busca dos números que sumen $${b}$ y cuyo producto sea $${ac}$.`, fig: { type: 'pairs', product: ac, sum: b, reveal: Math.abs(ac) > 40 } },
      { text: `Parte el término del medio en $${monoTex(n * p, 'x')}$ y $${monoTex(m * q, 'x')}$. ¿Qué tienen en común cada fila y cada columna?`, fig: { type: 'area', spec: areaOf(rows, cols, { hideCols: [true, true], hideRows: [true, true] }) } },
    ],
    traps: [
      { poly: mul(lin(m, q), lin(p, n)), why: 'Los números son correctos pero están en el paréntesis equivocado. Prueba a intercambiarlos.' },
      { poly: mul(lin(m, -n), lin(p, -q)), why: 'Muy cerca: los signos están al revés.' },
    ].filter((t) => !eq(t.poly, poly)),
  }
}

/* ───────────── 11. Agrupación ───────────── */
function agrupacion(rng: Rng, level: Level): Exercise {
  let A: Term[]
  let B: Term[]
  for (;;) {
    const s = level === 1 ? rng.int(1, 6) : rng.signed(1, 6)
    const t = level === 1 ? rng.int(2, 7) : rng.signed(1, 7)
    if (level === 2 && rng.chance(0.5)) {
      A = [[1, 'xx'], [t, '']]
      B = [[1, 'x'], [s, '']]
      if (t < 0 && isSquare(-t)) continue
    } else {
      A = [[level === 3 ? rng.int(2, 4) : 1, 'x'], [t, '']]
      B = [[level === 3 ? rng.int(1, 3) : 1, 'y'], [s, '']]
    }
    if (gcdOf(A.map((z) => z[0])) === 1 && gcdOf(B.map((z) => z[0])) === 1 && Math.abs(s) !== 1) break
  }
  const fs = [A, B].map((f) => add(...f.map((z) => mono(...z))))
  const poly = mul(...fs)
  // se escribe por filas: primer término de A por B, luego el segundo
  const rowsT = A.map((r) => B.map((c): Term => [r[0] * c[0], [...(r[1] + c[1])].sort().join('')]))
  const shown = T(rowsT.flat())
  return {
    ask: 'Factoriza agrupando.', tex: shown, vars: [...poly.keys()].some((k) => k.includes('y')) ? 'xy' : 'x', answer: factor(poly, fs), solution: productTex(fs),
    because: `$${monoTex(...A[0])}(${tex(fs[1])})${A[1][0] < 0 ? '' : '+'}${monoTex(...A[1])}(${tex(fs[1])})$: el paréntesis repetido es el factor común.`,
    hints: [
      { text: 'Cuatro términos son cuatro rectángulos. Ponlos en una cuadrícula de dos por dos.', fig: { type: 'area', spec: areaOf(A, B, { byPos: true, hideCols: [true, true], hideRows: [true, true] }) } },
      { text: `Mira la primera fila, $${T(rowsT[0])}$: su factor común es $${monoTex(...A[0])}$ y queda $(${tex(fs[1])})$.`, fig: { type: 'area', spec: areaOf(A, B, { byPos: true, hideRows: [false, true], hideCols: [true, true], glow: [[true, true], [false, false]] }) } },
      { text: `En la segunda fila sale $${monoTex(...A[1])}$ y queda el **mismo** paréntesis.`, fig: { type: 'area', spec: areaOf(A, B, { byPos: true, hideCols: [true, true], glow: [[false, false], [true, true]] }) } },
    ],
    traps: [{ poly: mul(add(mono(...A[0]), scale(mono(...A[1]), -1)), fs[1]), why: `Revisa el signo que sacas en el segundo grupo: es $${monoTex(...A[1])}$.` }],
  }
}

/* ───────────── 12. ¿Qué patrón es? ───────────── */
const CASES = {
  comun: 'Factor común',
  dif: 'Diferencia de cuadrados',
  tcp: 'Trinomio cuadrado perfecto',
  tri: 'Trinomio de suma y producto',
  grupo: 'Agrupación',
  no: 'No se puede con enteros',
} as const
type CaseId = keyof typeof CASES
const WHY: Record<CaseId, string> = {
  comun: 'Haría falta que algo cupiera en todos los términos.',
  dif: 'Eso pide dos términos: un cuadrado menos otro cuadrado.',
  tcp: 'Los extremos deben ser cuadrados y el del medio, el doble del producto de sus raíces.',
  tri: 'Se necesitan dos números enteros con esa suma y ese producto.',
  grupo: 'La agrupación es para cuatro términos.',
  no: 'Sí hay una forma. Mira cuántos términos tiene y qué comparten.',
}
function patron(rng: Rng, level: Level): Exercise {
  const id = rng.pick<CaseId>(level === 1 ? ['comun', 'dif', 'tcp', 'tri'] : ['comun', 'dif', 'tcp', 'tri', 'grupo', ...(level === 3 ? (['no', 'no'] as const) : [])])
  let shown = ''
  let why = ''
  let solution = ''
  if (id === 'comun') {
    const g = rng.int(2, 6)
    const [m, n] = rng.pick([[1, 3], [2, 5], [3, -2], [2, 1], [1, -7], [3, 5]])
    const p = mul(mono(g, 'x'), lin(m, n))
    shown = tex(p); solution = productTex([lin(m, n)], mono(g, 'x')); why = `$${g}x$ cabe en los dos términos.`
  } else if (id === 'dif') {
    const [m, n] = rng.pick([[1, 4], [1, 9], [2, 3], [3, 5], [5, 2], [1, 6], [4, 7]])
    const p = mul(lin(m, n), lin(m, -n))
    shown = tex(p); solution = productTex([lin(m, n), lin(m, -n)]); why = `Es $${sq(monoTex(m, 'x'))}-${n}^2$.`
  } else if (id === 'tcp') {
    const [m, n] = [level === 1 ? 1 : rng.int(1, 3), rng.pick([-7, -5, -4, 4, 5, 7])]
    const f = lin(m, n)
    shown = tex(pow(f, 2)); solution = productTex([f, f]); why = `Los extremos son cuadrados y el del medio es $2\\cdot ${monoTex(m, 'x')}\\cdot ${pr(n)}$.`
  } else if (id === 'tri') {
    const [p, q] = rng.pick([[2, 3], [1, 5], [4, -2], [5, -3], [-2, -6], [3, 7], [-1, -8]])
    shown = tex(mul(lin(1, p), lin(1, q))); solution = productTex([lin(1, p), lin(1, q)]); why = `$${p}$ y $${q}$ suman $${p + q}$ y multiplicados dan $${p * q}$.`
  } else if (id === 'grupo') {
    const [s, t] = [rng.int(2, 6), rng.int(2, 6)]
    shown = `xy+${s}x+${t}y+${s * t}`; solution = `(x+${t})(y+${s})`; why = `Por filas: $x(y+${s})+${t}(y+${s})$.`
  } else {
    let p: Poly
    do p = rng.chance(0.5) ? quad(1, 0, rng.pick([4, 9, 16, 25, 7, 3])) : quad(1, rng.int(1, 6), rng.int(1, 9))
    while (factorQuadratic(p.get('xx')!, p.get('x') ?? 0, p.get('')!))
    shown = tex(p); solution = CASES.no
    why = p.size === 2 ? 'Es una **suma** de cuadrados: ningún par de enteros con suma cero da un producto positivo.' : `No hay dos enteros que sumen $${p.get('x')}$ y multiplicados den $${p.get('')}$.`
  }
  const rest = rng.shuffle((Object.keys(CASES) as CaseId[]).filter((c) => c !== id && (level === 3 || c !== 'no') && (level > 1 || c !== 'grupo')))
  // Un TCP también es trinomio de suma y producto: se evita ofrecer las dos como si solo una valiera.
  const clash: Partial<Record<CaseId, CaseId>> = { tcp: 'tri' }
  const others = rest.filter((c) => clash[id] !== c).slice(0, 3)
  const nT = (shown.match(/[+-]/g)?.length ?? 0) + 1
  return {
    ask: '¿Qué patrón ves primero?', tex: shown, vars: '', solution: id === 'no' ? '\\text{No se factoriza con enteros}' : solution,
    because: why,
    answer: choice(rng, [{ label: CASES[id], ok: true, why }, ...others.map((c) => ({ label: CASES[c], why: WHY[c] }))]),
    hints: [
      { text: 'Empieza siempre igual: ¿hay algo que quepa en **todos** los términos?' },
      { text: nT === 2 ? 'Tiene dos términos. Si no hay factor común, mira si es un cuadrado menos otro cuadrado.' : nT === 3 ? 'Tiene tres términos. ¿Los extremos son cuadrados? ¿El del medio es el doble de sus raíces?' : 'Tiene cuatro términos: piensa en una cuadrícula de dos por dos.' },
    ],
  }
}

/** Un error típico puede coincidir por casualidad con la respuesta (2·4 = 4+4): ese no es trampa. */
const honest = (make: Skill['make']): Skill['make'] => (rng, level) => {
  const ex = make(rng, level)
  const a = ex.answer
  const target = a.type === 'number' ? num(a.value) : a.type === 'choice' ? null : a.poly
  return target && ex.traps ? { ...ex, traps: ex.traps.filter((t) => !eq(t.poly, target)) } : ex
}

const all: Skill[] = [
  { id: 'variable', code: 'v', title: 'Variables', sample: '3x+2', make: variable },
  { id: 'semejantes', code: 's', title: 'Términos semejantes', sample: '2x+3+x', make: semejantes },
  { id: 'distribuir', code: 'd', title: 'Productos como áreas', sample: '3(x+2)', make: distribuir },
  { id: 'binomio', code: 'b', title: 'Cuadrado de un binomio', sample: '(a+b)^2', make: binomio },
  { id: 'conjugados', code: 'c', title: 'Suma por diferencia', sample: '(a+b)(a-b)', make: conjugados },
  { id: 'comun', code: 'f', title: 'Factor común', sample: '6x^2+9x', make: comun },
  { id: 'dif-cuadrados', code: 'q', title: 'Diferencia de cuadrados', sample: 'x^2-9', make: difCuadrados },
  { id: 'perfecto', code: 't', title: 'Cuadrado perfecto', sample: 'x^2+6x+9', make: perfecto },
  { id: 'trinomio', code: 'x', title: 'Suma y producto', sample: 'x^2+5x+6', make: trinomio },
  { id: 'trinomio-a', code: 'y', title: 'Trinomio con a', sample: '2x^2+7x+3', make: trinomioA },
  { id: 'agrupacion', code: 'g', title: 'Agrupación', sample: 'ax+ay+bx+by', make: agrupacion },
  { id: 'patron', code: 'p', title: '¿Qué patrón es?', sample: '\\;?\\;', make: patron },
]

export const skills: Skill[] = all.map((s) => ({ ...s, make: honest(s.make) }))
