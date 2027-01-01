import { useMemo, useState, type FC, type ReactNode } from 'react'
import { lin, monoTex, mul, num, productTex, quad, tex } from '@/core/poly'
import { makeRng, randomSeed } from '@/core/rng'
import { AreaModel, type Seg } from '@/figures/AreaModel'
import { CutRect, parts } from '@/figures/CutRect'
import { DiffSquares, MinusSquare, PlusSquare } from '@/figures/Notables'
import { PQMap, REGION, regionOf } from '@/figures/PQMap'
import { QuadBoard } from '@/figures/QuadBoard'
import { Segmented, Slider, Stepper, Switch } from '@/ui/controls'
import { Icon } from '@/ui/Icon'
import { sfx } from '@/ui/sound'
import { Rich, Tex } from '@/ui/Tex'
import type { Lab } from '../types'
import { expanded, factored } from './scenes'
import { layoutTrinomial } from './trinomial'

/** Mesa del laboratorio: figura sobre el papel, controles en un panel flotante de vidrio. */
function Bench({ stage, lines, note, children }: { stage: ReactNode; lines: string[]; note: string; children: ReactNode }) {
  return (
    <div className="bench">
      <div className="bench-stage">{stage}</div>
      <div className="bench-read" aria-live="polite">
        {lines.map((l, i) => <div key={i} className={i === 0 ? 'lead' : ''}><Tex>{l}</Tex></div>)}
        <p><Rich>{note}</Rich></p>
      </div>
      <div className="bench-panel glass">{children}</div>
    </div>
  )
}

/* 1 ─ Mapa de p y q */
const MapLab: FC = () => {
  const [[p, q], set] = useState<[number, number]>([4, 2])
  const [curves, setCurves] = useState(false)
  const [goal, setGoal] = useState<[number, number] | null>(null)
  const hit = goal && p + q === goal[0] + goal[1] && p * q === goal[0] * goal[1]
  const reg = regionOf(p, q)
  const ask = () => {
    const r = makeRng(randomSeed())
    let g: [number, number]
    do g = [r.int(-6, 6), r.int(-6, 6)]
    while (g[0] + g[1] === p + q && g[0] * g[1] === p * q)
    setGoal(g)
    sfx.snap()
  }
  return (
    <Bench
      stage={<div className="duo map"><PQMap p={p} q={q} curves={curves} onChange={(a, b) => { set([a, b]); if (goal && a + b === goal[0] + goal[1] && a * b === goal[0] * goal[1] && !hit) sfx.ok(2) }} /><QuadBoard p={p} q={q} extent={6} max={34} /></div>}
      lines={[`${factored(p, q)}=${expanded(p, q)}`]}
      note={`**${REGION[reg].name}.** ${REGION[reg].text}`}
    >
      <Stepper name="p" label="Número p" min={-6} max={6} value={p} onChange={(v) => set([v, q])} />
      <Stepper name="q" label="Número q" min={-6} max={6} value={q} onChange={(v) => set([p, v])} />
      <Switch on={curves} onChange={setCurves}>Ver suma y producto</Switch>
      {curves && <p className="hint-line"><Rich>{`La línea {AB|verde} reúne los puntos con suma $${p + q}$; la curva {B|amarilla}, los de producto $${p * q}$. Factorizar es encontrar **dónde se cruzan**.`}</Rich></p>}
      <div className="challenge">
        {goal ? (
          <>
            <span>{hit ? <span className="check ok"><Icon name="check" size={18} />¡Lo encontraste!</span> : 'Lleva el punto hasta'}</span>
            <Tex>{expanded(...goal)}</Tex>
            <button type="button" className="btn line small" onClick={ask}>{hit ? 'Otro reto' : 'Cambiar'}</button>
          </>
        ) : <button type="button" className="btn ink small" onClick={ask}>Ponme un reto</button>}
      </div>
    </Bench>
  )
}

/* 2 ─ Constructor de rectángulos */
const side = (m: number, n: number, x: number): Seg[] => {
  const s: Seg[] = []
  if (m) s.push({ tex: monoTex(m, 'x'), size: m * x, tone: 'a', n: m })
  if (n) s.push({ tex: String(n), size: Math.abs(n), tone: 'b', neg: n < 0, n: Math.abs(n) })
  return s
}
const termOf = (s: Seg): [number, string] => (s.tone === 'a' ? [s.n!, 'x'] : [s.neg ? -s.n! : s.n!, ''])
const cellsOf = (rows: Seg[], cols: Seg[]) => rows.map((r) => cols.map((c) => { const [a, b] = [termOf(r), termOf(c)]; return monoTex(a[0] * b[0], a[1] + b[1]) }))

const BuildLab: FC = () => {
  const [m, setM] = useState(2)
  const [n, setN] = useState(3)
  const [p, setP] = useState(1)
  const [q, setQ] = useState(2)
  const [x, setX] = useState(4)
  const [view, setView] = useState<'tiles' | 'areas'>('tiles')
  const [cols, rows] = [side(m, n, x), side(p, q, x)]
  const cells = cellsOf(rows, cols)
  const poly = mul(lin(m, n), lin(p, q))
  const value = (m * x + n) * (p * x + q)
  const sumTex = cells.flat().map((t, i) => (i && !t.startsWith('-') ? '+' : '') + t).join('')
  const two = productTex([lin(p, q), lin(m, n)])
  const like = n !== 0 && q !== 0
  return (
    <Bench
      stage={<AreaModel spec={{ rows, cols, cells }} seams={view === 'tiles'} max={44} label={`Rectángulo de ${m} x más ${n} por ${p} x más ${q}`} />}
      lines={[`${two}=${tex(poly, { color: true })}`, ...(like ? [`=${sumTex}`] : [])]}
      note={`Con $x=${x}$ el área vale $${value}$${n < 0 || q < 0 ? '. Las piezas {N|rayadas} restan.' : ', y da lo mismo con cualquiera de las dos escrituras.'}`}
    >
      <div className="row"><span className="lbl">Ancho</span><Stepper name="x" label="Equis en el ancho" min={1} max={3} value={m} onChange={setM} /><Stepper name="1" label="Unidades en el ancho" min={-5} max={5} value={n} onChange={setN} /></div>
      <div className="row"><span className="lbl">Alto</span><Stepper name="x" label="Equis en el alto" min={1} max={3} value={p} onChange={setP} /><Stepper name="1" label="Unidades en el alto" min={-5} max={5} value={q} onChange={setQ} /></div>
      <Slider name="x" label="Largo de x" min={2} max={6} value={x} onChange={setX} />
      <Segmented label="Cómo ver la figura" value={view} onChange={setView} options={[{ id: 'tiles', label: 'Divididas' }, { id: 'areas', label: 'Combinadas' }]} />
    </Bench>
  )
}

/* 3 ─ Del trinomio al rectángulo */
const FindLab: FC = () => {
  const [a, setA] = useState(2)
  const [b, setB] = useState(7)
  const [c, setC] = useState(6)
  const [u, setU] = useState(1)
  const { v, ac, closes, sol, f, rows, cols, cells } = useMemo(() => layoutTrinomial(a, b, c, u), [a, b, c, u])
  return (
    <Bench
      stage={<AreaModel
        spec={{ rows, cols, cells, approx: closes }}
        gap={closes ? 0 : 0.35} max={54} label="Cuatro piezas del trinomio"
      />}
      lines={[closes && f ? `${tex(quad(a, b, c))}=${productTex([lin(...f.left), lin(...f.right)], num(f.k))}` : tex(quad(a, b, c)), `${u}\\cdot ${v < 0 ? `(${v})` : v}=${u * v}\\;${closes ? '=' : '\\neq'}\\;${a}\\cdot ${c < 0 ? `(${c})` : c}=${ac}`]}
      note={closes ? 'Las diagonales coinciden: las piezas cierran un rectángulo.' : sol ? 'Las diagonales no coinciden todavía. Cambia el reparto de las franjas.' : `Ningún par de enteros suma $${b}$ y multiplicado da $${ac}$: con enteros, este trinomio **no se factoriza**.`}
    >
      <div className="trio">
        <Stepper name="a" label="Coeficiente a" min={1} max={4} value={a} onChange={setA} />
        <Stepper name="b" label="Coeficiente b" min={-15} max={15} value={b} onChange={setB} />
        <Stepper name="c" label="Coeficiente c" min={-20} max={20} value={c} onChange={setC} />
      </div>
      <Slider name={`\\text{reparto}`} label="Franjas de la primera fila" min={-20} max={20} value={u} onChange={setU} show={(n) => `${n} y ${b - n}`.replace(/-/g, '−')} />
      <button type="button" className="btn ink small" disabled={!sol || closes} onClick={() => sol && (sfx.snap(), setU(sol[0]))}>{sol ? 'Encontrar el reparto' : 'No hay reparto entero'}</button>
    </Bench>
  )
}

/* 4 ─ Cortar y unir */
const CutLab: FC = () => {
  const [W, setW] = useState(10)
  const [H, setH] = useState(7)
  const [cx, setCx] = useState([6])
  const [cy, setCy] = useState([4])
  const [open, setOpen] = useState(false)
  const cols = parts(W, cx).filter((c) => c.len)
  const rows = parts(H, cy).filter((c) => c.len)
  const sum = (s: { len: number }[]) => (s.length > 1 ? `(${s.map((c) => c.len).join('+')})` : String(s[0].len))
  const all = rows.flatMap((r) => cols.map((c) => r.len * c.len))
  const isSq = W === H && cols.length === 2 && rows.length === 2 && cols[0].len === rows[0].len
  const addCut = (cuts: number[], total: number) => {
    const p = parts(total, cuts).sort((a, b) => b.len - a.len)[0]
    return [...cuts, p.at + Math.floor(p.len / 2)]
  }
  const size = (set: (n: number) => void, cuts: number[], setCuts: (c: number[]) => void) => (n: number) => (set(n), setCuts(cuts.map((c) => Math.min(c, n - 1))))
  return (
    <Bench
      stage={<CutRect W={W} H={H} cx={cx} cy={cy} gap={open ? 0.45 : 0} max={54} onCx={(i, v) => v > 0 && v < W && setCx(cx.map((c, k) => (k === i ? v : c)))} onCy={(i, v) => v > 0 && v < H && setCy(cy.map((c, k) => (k === i ? v : c)))} />}
      lines={[`${sum(rows)}\\cdot${sum(cols)}=${W * H}`, ...(all.length > 1 ? [`=${all.join('+')}`] : [])]}
      note={isSq ? `Los cortes son iguales en los dos lados: es $(${cols[0].len}+${cols[1].len})^2$, el cuadrado de un binomio.` : all.length === 1 ? 'Un solo rectángulo. Añade un corte para dividirlo.' : 'Corta donde quieras: la suma de las partes nunca cambia.'}
    >
      <div className="two"><Stepper name="\text{Ancho}" label="Ancho" min={4} max={14} value={W} onChange={size(setW, cx, setCx)} /><Stepper name="\text{Alto}" label="Alto" min={4} max={10} value={H} onChange={size(setH, cy, setCy)} />
        <Stepper name="\text{Cortes verticales}" label="Cortes verticales" min={0} max={2} value={cx.length} onChange={(n) => (sfx.snap(), setCx(n > cx.length ? addCut(cx, W) : cx.slice(0, -1)))} />
        <Stepper name="\text{Cortes horizontales}" label="Cortes horizontales" min={0} max={2} value={cy.length} onChange={(n) => (sfx.snap(), setCy(n > cy.length ? addCut(cy, H) : cy.slice(0, -1)))} />
      </div>
      <Switch on={open} onChange={(b) => (sfx.snap(), setOpen(b))}>Separar las partes</Switch>
    </Bench>
  )
}

/* 5 ─ Transformador de productos notables */
type Mode = 'mas' | 'menos' | 'dif'
const MorphLab: FC = () => {
  const [mode, setMode] = useState<Mode>('mas')
  const [a, setA] = useState(5)
  const [b0, setB] = useState(2)
  const [nums, setNums] = useState(false)
  const [step, setStep] = useState(0)
  // cada producto admite un b distinto; al cambiar de uno a otro se ajusta al que cabe
  const b = Math.min(b0, mode === 'mas' ? 4 : a - 1)
  const pick = (m: Mode) => (setMode(m), setStep(0))
  const last = mode === 'menos' ? 4 : 1
  const next = () => {
    sfx.snap()
    setStep(step >= last ? 0 : step + 1)
  }
  const info = {
    mas: { l: '(a+b)^2=\\A{a^2}+\\AB{2ab}+\\B{b^2}', n: `(${a}+${b})^2=${a * a}+${2 * a * b}+${b * b}=${(a + b) ** 2}`, btn: ['Separar las piezas', 'Juntar las piezas'], t: 'Dos cuadrados en diagonal y dos franjas iguales.' },
    menos: { l: '(a-b)^2=\\A{a^2}-\\N{2ab}+\\B{b^2}', n: `(${a}-${b})^2=${a * a}-${2 * a * b}+${b * b}=${(a - b) ** 2}`, btn: ['Quitar una franja', 'Quitar la otra', 'Devolver la esquina', 'Saldar la cuenta', 'Empezar de nuevo'], t: step === 2 ? 'La esquina se quitó dos veces.' : 'Recorta dos franjas y devuelve la esquina.' },
    dif: { l: '(a+b)(a-b)=\\A{a^2}-\\B{b^2}', n: `(${a}+${b})(${a}-${b})=${a * a}-${b * b}=${a * a - b * b}`, btn: ['Cortar, girar y pegar', 'Volver a la L'], t: 'La L y el rectángulo tienen la misma área.' },
  }[mode]
  return (
    <Bench
      stage={mode === 'mas' ? <PlusSquare a={a} b={b} frame={11} gap={step ? 0.5 : 0} nums={nums} />
        : mode === 'menos' ? <MinusSquare a={a} b={b} stage={step} nums={nums} frame={7} />
          : <DiffSquares a={a} b={b} t={step ? 2 : 0} nums={nums} frame={[13.2, 7]} />}
      lines={[info.l, info.n]} note={info.t}
    >
      <Segmented label="Producto notable" className="fill" value={mode} onChange={pick} options={[{ id: 'mas', label: <Tex>(a+b)^2</Tex>, aria: 'Cuadrado de una suma' }, { id: 'menos', label: <Tex>(a-b)^2</Tex>, aria: 'Cuadrado de una resta' }, { id: 'dif', label: <Tex>a^2-b^2</Tex>, aria: 'Diferencia de cuadrados' }]} />
      <Slider name="a" label="Valor de a" min={3} max={7} value={a} onChange={setA} />
      <Slider name="b" label="Valor de b" min={1} max={mode === 'mas' ? 4 : 6} value={b} onChange={(v) => setB(mode === 'mas' ? v : Math.min(v, a - 1))} />
      <div className="row"><button type="button" className="btn ink small" onClick={next}>{info.btn[step]}</button><Switch on={nums} onChange={setNums}>Ver números</Switch></div>
    </Bench>
  )
}

export const labs: Lab[] = [
  { id: 'mapa', title: 'El mapa de p y q', text: 'Mueve un punto y recorre todos los productos $(x+p)(x+q)$.', glyph: 'map', View: MapLab },
  { id: 'constructor', title: 'Constructor de rectángulos', text: 'Elige los lados y mira qué área sale, con baldosas o en bloque.', glyph: 'build', View: BuildLab },
  { id: 'trinomio', title: 'Del trinomio al rectángulo', text: 'Pon $a$, $b$ y $c$ y reparte las franjas hasta que cierre.', glyph: 'diag', View: FindLab },
  { id: 'cortes', title: 'Cortar y unir', text: 'Divide un rectángulo por donde quieras sin perder área.', glyph: 'cut', View: CutLab },
  { id: 'notables', title: 'Productos que se transforman', text: 'Cambia $a$ y $b$, separa las piezas y vuelve a armarlas.', glyph: 'square', View: MorphLab },
]
