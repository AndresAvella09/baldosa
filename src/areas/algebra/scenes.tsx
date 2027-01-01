import { useEffect, useRef, useState, type FC, type ReactNode } from 'react'
import { factorQuadratic, gcdOf, pairsOf } from '@/core/factor'
import { commonVars, monoTex } from '@/core/poly'
import { AreaModel } from '@/figures/AreaModel'
import { Balance, type Pan } from '@/figures/Balance'
import { CutRect } from '@/figures/CutRect'
import { DiffSquares, MinusSquare, PlusSquare } from '@/figures/Notables'
import { Pairs } from '@/figures/Pairs'
import { PQMap, REGION, regionOf, type Region } from '@/figures/PQMap'
import { QuadBoard } from '@/figures/QuadBoard'
import { areaOf, numbersArea, times, type Term } from '@/figures/spec'
import { Block, Edge, Piece, Scene, Stage, useU } from '@/figures/Stage'
import { Train } from '@/figures/Train'
import { Segmented, Slider, Stepper } from '@/ui/controls'
import { Icon } from '@/ui/Icon'
import { sfx } from '@/ui/sound'
import { Rich, Tex } from '@/ui/Tex'
import type { SceneProps } from '../types'
import { commonLayout, FRAME } from './common'

const sg = (n: number) => (n < 0 ? String(n) : `+${n}`)
const Again = ({ onClick, label = 'Empezar de nuevo' }: { onClick: () => void; label?: string }) => (
  <button type="button" className="btn quiet small" onClick={onClick}><Icon name="redo" size={19} />{label}</button>
)
const M = ({ children }: { children: string }) => <Tex>{children}</Tex>
const Note = ({ children }: { children: string }) => <small><Rich>{children}</Rich></small>

/* ── Variables ─────────────────────────────────────────── */
export const trainScene = (m: number, n: number, target: number, start: number): FC<SceneProps> =>
  function TrainScene({ onDone }) {
    const [x, setX] = useState(start)
    const total = m * x + n
    useEffect(() => { if (total === target) onDone() }, [total, onDone])
    const e = `${m === 1 ? '' : m}\\AB{x}+\\B{${n}}`
    return (
      <Scene
        stage={<Train x={x} m={m} n={n} len={m * 9 + n} target={target} />}
        readout={<><M>{`${e}=${total}`}</M><Note>{`con $x=${x}$`}</Note></>}
        dock={<Slider name="x" label="Valor de x" min={1} max={9} value={x} onChange={setX} />}
      />
    )
  }

export const balanceScene = (L0: Pan, R0: Pan, val: number): FC<SceneProps> =>
  function BalanceScene({ onDone }) {
    const [[L, R], set] = useState<[Pan, Pan]>([L0, R0])
    const diff = L.x * val + L.u - (R.x * val + R.u)
    const alone = L.x === 1 && L.u === 0 && R.x === 0 && diff === 0
    const canSplit = L.x > 1 && L.u === 0 && R.x === 0 && diff === 0
    const lost = (L.u === 0 && diff > 0) || (R.u === 0 && diff < 0)
    useEffect(() => { if (alone) onDone() }, [alone, onDone])
    const take = (side: 'L' | 'R', what: 'x' | 'u') => {
      if (what === 'x' && (L.x === 0 || R.x === 0)) return sfx.no()
      sfx.snap()
      const less = (p: Pan): Pan => ({ ...p, [what]: p[what] - 1 })
      set(([l, r]) => (side === 'L' ? [less(l), r] : [l, less(r)]))
    }
    const t = (p: Pan) => [p.x ? `\\AB{${monoTex(p.x, 'x')}}` : '', p.u ? `\\B{${p.u}}` : ''].filter(Boolean).join('+') || '0'
    return (
      <Scene
        stage={<Balance L={L} R={R} val={val} onTake={take} />}
        readout={<>
          <M>{`${t(L)}${diff === 0 ? '=' : '\\neq'}${t(R)}`}</M>
          <Note>{alone ? '¡La $x$ quedó sola!' : lost ? 'Te pasaste de un lado. Empieza de nuevo sin miedo.' : diff ? 'Se inclinó: quita lo mismo del otro plato.' : canSplit ? 'Ahora reparte entre las equis.' : 'Toca una pieza para quitarla.'}</Note>
        </>}
        dock={<>
          {L0.x > 1 && <button type="button" className="btn line small" disabled={!canSplit} onClick={() => (sfx.snap(), set([{ x: 1, u: 0 }, { x: 0, u: R.u / L.x }]))}>Repartir en {L0.x}</button>}
          <Again onClick={() => set([L0, R0])} />
        </>}
      />
    )
  }

/* ── Términos semejantes ───────────────────────────────── */
export const ShapesScene: FC<SceneProps> = ({ onDone }) => {
  const [x, setX] = useState(3)
  const seen = useRef(new Set([3]))
  return (
    <Scene
      stage={
        <Stage w={11.4} h={6} max={58} label={`Cuadrado de lado ${x}, tira de largo ${x} y una unidad`} pad={[34, 10, 10, 40]}>
          <Edge side="top" at={0} len={x} tone="a" tex="x" /><Edge side="left" at={0} len={x} tone="a" tex="x" />
          <Block x={0} y={0} w={x} h={x} kind="a2" tex="x^2" />
          <Edge side="top" at={7.3} len={1} tone="b" tex="1" /><Edge side="left" at={0} off={7.3} len={x} tone="a" tex="x" />
          <Block x={7.3} y={0} w={1} h={x} kind="ab" tex="x" />
          <Edge side="top" at={10.4} len={1} tone="b" tex="1" /><Edge side="left" at={0} off={10.4} len={1} tone="b" tex="1" />
          <Block x={10.4} y={0} w={1} h={1} kind="b2" tex="1" />
        </Stage>
      }
      readout={<><M>{`\\A{x^2}=${x * x}`}</M><M>{`\\AB{x}=${x}`}</M><M>{'\\B{1}=1'}</M></>}
      dock={<Slider name="x" label="Valor de x" min={1} max={6} value={x} onChange={(v) => { setX(v); seen.current.add(v); if (seen.current.size >= 4) onDone() }} />}
    />
  )
}

type Form = 'xx' | 'x' | ''
const TILE: Record<Form, { w: number; h: number; kind: 'a2' | 'ab' | 'b2'; tex: string; name: string }> = {
  xx: { w: 2.1, h: 2.1, kind: 'a2', tex: 'x^2', name: 'x al cuadrado' },
  x: { w: 2.1, h: 0.95, kind: 'ab', tex: 'x', name: 'x' },
  '': { w: 0.95, h: 0.95, kind: 'b2', tex: '1', name: 'uno' },
}
const LOOSE: { f: Form; x: number; y: number }[] = [
  { f: 'x', x: 0.4, y: 0.3 }, { f: '', x: 3.3, y: 0.1 }, { f: 'xx', x: 5, y: 0.2 }, { f: '', x: 7.9, y: 0.5 }, { f: 'x', x: 9.7, y: 0.2 },
  { f: 'xx', x: 11, y: 1.9 }, { f: '', x: 1, y: 2.3 }, { f: 'x', x: 2.9, y: 2.5 }, { f: '', x: 8.6, y: 2.5 },
]
const TRAYS: Form[] = ['xx', 'x', '']

export const SortScene: FC<SceneProps> = ({ onDone }) => {
  const [home, setHome] = useState<boolean[]>(LOOSE.map(() => false))
  const [sel, setSel] = useState<number | null>(null)
  const [msg, setMsg] = useState('Arrastra cada pieza, o tócala y luego toca su bandeja.')
  const TY = 4.9
  const put = (i: number, tray: Form) => {
    setSel(null)
    if (LOOSE[i].f !== tray) {
      sfx.no()
      setMsg(`Esa pieza es $${TILE[LOOSE[i].f].tex}$ y la bandeja es de $${TILE[tray].tex}$. No tienen la misma forma.`)
      return
    }
    sfx.snap()
    const next = home.map((h, k) => h || k === i)
    setHome(next)
    setMsg(next.every(Boolean) ? 'Cada forma con las suyas.' : 'Encajó.')
    if (next.every(Boolean)) onDone()
  }
  const slot = (i: number) => {
    const f = LOOSE[i].f
    const k = LOOSE.slice(0, i).filter((l, j) => l.f === f && home[j]).length
    const t = TRAYS.indexOf(f) * 4.8
    return f === 'xx' ? { x: t + 0.1 + k * 2.15, y: TY + 0.5 } : f === 'x' ? { x: t + 1.15, y: TY + 0.25 + k * 1.02 } : { x: t + 1.2 + (k % 2) * 1.05, y: TY + 0.5 + Math.floor(k / 2) * 1.05 }
  }
  const n = (f: Form) => LOOSE.filter((l, i) => l.f === f && home[i]).length
  return (
    <Scene
      stage={
        <Stage w={14} h={9.3} max={50} pad={[4, 6, 6, 6]} label="Mesa con piezas sueltas y tres bandejas">
          {TRAYS.map((f, t) => <Tray key={f} x={t * 4.8} y={TY} w={4.4} h={4.2} tex={TILE[f].tex} active={sel !== null} onClick={() => sel !== null && put(sel, f)} />)}
          {LOOSE.map((l, i) => {
            const T = TILE[l.f]
            const at = home[i] ? slot(i) : l
            return (
              <Piece
                key={i} {...at} w={T.w} h={T.h} kind={T.kind} tex={T.tex} glow={sel === i} enabled={!home[i]} z={2} aria={`Pieza ${T.name}`}
                onTap={() => (sfx.tick(), setSel(sel === i ? null : i))}
                onDrop={(cx, cy) => { if (cy > TY - 0.3) put(i, TRAYS[Math.max(0, Math.min(2, Math.floor((cx + 0.2) / 4.8)))]) }}
              />
            )
          })}
        </Stage>
      }
      readout={home.every(Boolean) ? <M>{`\\A{${n('xx')}x^2}+\\AB{${n('x')}x}+\\B{${n('')}}`}</M> : <Note>{msg}</Note>}
    />
  )
}
function Tray({ x, y, w, h, tex, active, onClick }: { x: number; y: number; w: number; h: number; tex: string; active: boolean; onClick: () => void }) {
  const u = useU()
  return (
    <button type="button" className={`tray ${active ? 'active' : ''}`} tabIndex={active ? 0 : -1} aria-label="Bandeja" onClick={onClick} style={{ width: w * u, height: h * u, transform: `translate(${x * u}px, ${y * u}px)` }}>
      <span><Tex>{tex}</Tex></span>
    </button>
  )
}

export const EqualScene: FC<SceneProps> = ({ onDone }) => {
  const [x, setX] = useState(2)
  return (
    <Scene
      stage={
        <Stage w={11.5} h={6} max={56} label={`Cuadrado de lado ${x} junto a cuatro tiras de largo ${x}`}>
          <Edge side="top" at={0} len={x} tone="a" tex="x" /><Edge side="left" at={0} len={x} tone="a" tex="x" />
          <Block x={0} y={0} w={x} h={x} kind="a2" tex="x^2" />
          <Edge side="top" at={7.5} len={4} tone="b" tex="4" />
          <Block x={7.5} y={0} w={4} h={x} nx={4} kind="ab" tex="4x" />
        </Stage>
      }
      readout={<M>{`\\A{x^2}=${x * x}\\quad ${x === 4 ? '=' : x * x < 4 * x ? '<' : '>'}\\quad\\AB{4x}=${4 * x}`}</M>}
      dock={<Slider name="x" label="Valor de x" min={1} max={6} value={x} onChange={(v) => { setX(v); if (v === 4) onDone() }} />}
    />
  )
}

export const ZeroScene: FC<SceneProps> = ({ onDone }) => {
  const P = 5
  const Q = 2
  const [st, setSt] = useState<number[]>(Array(Q).fill(0)) // 0 suelta · 1 encima · 2 se fueron
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const hit = (i: number) => {
    if (st[i]) return
    sfx.snap()
    setSt((s) => s.map((v, k) => (k === i ? 1 : v)))
    timers.current.push(window.setTimeout(() => {
      setSt((s) => {
        const n = s.map((v, k) => (k === i ? 2 : v))
        if (n.every((v) => v === 2)) onDone()
        return n
      })
    }, 620))
  }
  const gone = st.filter((v) => v === 2).length
  return (
    <Scene
      stage={
        <Stage w={8.7} h={6.6} max={54} shift={[gone * 0.95, gone === Q ? 1.8 : 0]} pad={[10, 10, 10, 10]} label="Cinco tiras x y dos tiras menos x">
          {Array.from({ length: P }, (_, i) => <Block key={i} x={i * 1.9} y={0} w={1.1} h={3} kind="ab" tex="x" gone={st[P - 1 - i] === 2} />)}
          {st.map((v, i) => (
            <Block key={`n${i}`} x={v ? (P - 1 - i) * 1.9 : 1.9 + i * 3.8} y={v ? 0 : 3.6} w={1.1} h={3} kind="ab" neg tex="-x" gone={v === 2} z={4} onClick={v ? undefined : () => hit(i)} aria="Tira negativa: júntala con una positiva" />
          ))}
        </Stage>
      }
      readout={<M>{gone === Q ? `\\AB{5x}-\\N{2x}=\\AB{3x}` : `\\AB{${P - gone}x}-\\N{${monoTex(Q - gone, 'x')}}`}</M>}
      dock={<Again onClick={() => setSt(Array(Q).fill(0))} />}
    />
  )
}

/* ── Áreas ─────────────────────────────────────────────── */
export const cutScene = (W: number, H: number, goal: number, start: number): FC<SceneProps> =>
  function CutScene({ onDone }) {
    const [c, setC] = useState(start)
    return (
      <Scene
        stage={<CutRect W={W} H={H} cx={[c]} cy={[]} onCx={(_, v) => { if (v > 0 && v < W) { setC(v); if (v === goal) onDone() } }} />}
        readout={<M>{`${H}\\cdot ${W}=${H}\\cdot\\A{${c}}+${H}\\cdot\\B{${W - c}}=${H * c}+${H * (W - c)}=${H * W}`}</M>}
      />
    )
  }

/** Rectángulo cuyas partes se descubren tocando. */
export const revealScene = (o: { rows: Term[]; cols: Term[]; /** Producto de partida. */ from: string; final?: string; byPos?: boolean; numbers?: boolean }): FC<SceneProps> =>
  function RevealScene({ onDone }) {
    const [open, setOpen] = useState<boolean[][]>(o.rows.map(() => o.cols.map(() => false)))
    const all = open.flat().every(Boolean)
    const hidden = open.map((r) => r.map((v) => !v))
    const spec = o.numbers ? numbersArea(o.rows.map((t) => t[0]), o.cols.map((t) => t[0]), hidden) : areaOf(o.rows, o.cols, { hidden, byPos: o.byPos })
    const tap = (i: number, j: number) => {
      sfx.snap()
      const n = open.map((r, a) => r.map((v, b) => v || (a === i && b === j)))
      setOpen(n)
      if (n.flat().every(Boolean)) onDone()
    }
    const parts = o.rows.flatMap((r, i) => o.cols.map((c, j) => {
      const [k, v] = times(r, c)
      const first = i === 0 && j === 0
      const col = k < 0 ? 'N' : i === 0 && j === 0 ? 'A' : i === j ? 'B' : 'AB'
      return open[i][j] ? `${k < 0 ? '-' : first ? '' : '+'}\\${o.rows.length === 1 && !v.includes('xx') ? (v ? 'AB' : 'B') : col}{${monoTex(Math.abs(k), v)}}` : `${first ? '' : '+'}\\square`
    }))
    return (
      <Scene
        stage={<AreaModel spec={spec} label="Rectángulo dividido en partes" onCell={tap} max={66} />}
        readout={<M>{`${o.from}=${parts.join('')}${all && o.final ? `=${o.final}` : ''}`}</M>}
      />
    )
  }

/* ── Cuadrado de un binomio ────────────────────────────── */
export const BinomPuzzle: FC<SceneProps> = ({ onDone }) => {
  const [a, b] = [4, 2]
  const holes = [{ x: a, y: 0, w: b, h: a }, { x: 0, y: a, w: a, h: b }]
  const park = [{ x: 7.1, y: 0, w: b, h: a }, { x: 7.1, y: 4.5, w: a, h: b }]
  const [at, setAt] = useState<(number | null)[]>([null, null])
  const place = (i: number, hole: number) => {
    if (at.includes(hole)) hole = 1 - hole
    sfx.snap()
    const n = at.map((v, k) => (k === i ? hole : v))
    setAt(n)
    if (n.every((v) => v !== null)) onDone()
  }
  const full = at.every((v) => v !== null)
  return (
    <Scene
      stage={
        <Stage w={11.1} h={6.5} max={60} label="Cuadrado de lado a más b con dos huecos">
          <Edge side="top" at={0} len={a} tone="a" tex="a" /><Edge side="top" at={a} len={b} tone="b" tex="b" />
          <Edge side="left" at={0} len={a} tone="a" tex="a" /><Edge side="left" at={a} len={b} tone="b" tex="b" />
          {holes.map((h, i) => <Block key={i} {...h} ghost />)}
          <Block x={0} y={0} w={a} h={a} kind="a2" tex="a^2" />
          <Block x={a} y={a} w={b} h={b} kind="b2" tex="b^2" />
          {at.map((v, i) => (
            <Piece
              key={i} {...(v === null ? park[i] : holes[v])} kind="ab" tex="ab" z={5} enabled={v === null} aria="Franja a por b: colócala en un hueco"
              onTap={() => place(i, i)}
              onDrop={(cx, cy) => { if (cx < a + b + 0.5 && cy < a + b + 0.5) place(i, cx - cy > 0 ? 0 : 1) }}
            />
          ))}
        </Stage>
      }
      readout={<M>{full ? '(a+b)^2=\\A{a^2}+\\AB{2ab}+\\B{b^2}' : `(a+b)^2=\\A{a^2}+\\B{b^2}+{}\\AB{${at.some((v) => v !== null) ? 'ab+{}' : ''}?}`}</M>}
    />
  )
}

export const HolesScene: FC<SceneProps> = ({ onDone }) => {
  const [a, setA] = useState(3)
  const [b, setB] = useState(2)
  useEffect(() => { if (b === 0) onDone() }, [b, onDone])
  const gap = 2 * a * b
  return (
    <Scene
      stage={<PlusSquare a={a} b={b} frame={9} nums onlySquares />}
      readout={<>
        <M>{`(${a}+${b})^2=${(a + b) ** 2}`}</M>
        <M>{`${a}^2+${b}^2=${a * a + b * b}`}</M>
        <Note>{gap ? `faltan ${gap}` : 'no falta nada'}</Note>
      </>}
      dock={<>
        <Slider name="a" label="Valor de a" min={1} max={5} value={a} onChange={setA} />
        <Slider name="b" label="Valor de b" min={0} max={4} value={b} onChange={setB} />
      </>}
    />
  )
}

export const MinusScene: FC<SceneProps> = ({ onDone }) => {
  const [s, setS] = useState(0)
  useEffect(() => {
    if (s !== 3) return
    const t = setTimeout(() => (setS(4), onDone()), 950)
    return () => clearTimeout(t)
  }, [s, onDone])
  const say = [
    ['\\A{a^2}', 'Queremos un cuadrado de lado $a-b$.'],
    ['\\A{a^2}-\\N{ab}', 'Una franja de alto $a$ y ancho $b$, fuera.'],
    ['\\A{a^2}-\\N{ab}-\\N{ab}', 'La esquina se quitó **dos veces**: quedamos debiendo $b^2$.'],
    ['\\A{a^2}-\\N{2ab}+\\B{b^2}', 'Devolvemos la esquina…'],
    ['(a-b)^2=\\A{a^2}-\\N{2ab}+\\B{b^2}', 'Cuentas saldadas.'],
  ][s]
  const btn = ['Quitar una franja', 'Quitar la otra', 'Devolver la esquina']
  return (
    <Scene
      stage={<MinusSquare a={5} b={1.6} stage={s} />}
      readout={<><M>{say[0]}</M><Note>{say[1]}</Note></>}
      dock={<>
        {s < 3 && <button type="button" className="btn ink small" onClick={() => (sfx.snap(), setS(s + 1))}>{btn[s]}</button>}
        {s > 0 && s !== 3 && <Again onClick={() => setS(0)} />}
      </>}
    />
  )
}

/* ── Suma por diferencia ───────────────────────────────── */
export const DiffScene: FC<SceneProps> = ({ onDone }) => {
  const [t, setT] = useState<0 | 2>(0)
  return (
    <Scene
      stage={<DiffSquares a={5} b={2} t={t} onPiece={() => (sfx.snap(), setT(2), onDone())} />}
      readout={<M>{t ? '\\A{a^2}-\\B{b^2}=(\\A{a}+\\B{b})(\\A{a}-\\B{b})' : '\\A{a^2}-\\B{b^2}'}</M>}
      dock={t ? <Again label="Volver a la L" onClick={() => setT(0)} /> : undefined}
    />
  )
}

export const DiffNumScene: FC<SceneProps> = ({ onDone }) => {
  const [a, setA] = useState(6)
  const [b0, setB] = useState(3)
  const [view, setView] = useState<'l' | 'r'>('l')
  const b = Math.min(b0, a - 1)
  const area = a * a - b * b
  return (
    <Scene
      stage={<DiffSquares a={a} b={b} t={view === 'l' ? 0 : 2} nums frame={[13.2, 7]} />}
      readout={<M>{`${a}^2-${b}^2=${a * a}-${b * b}=${a + b}\\cdot ${a - b}=${area}`}</M>}
      dock={<>
        <Slider name="a" label="Valor de a" min={3} max={7} value={a} onChange={(v) => { setA(v); if (v * v - Math.min(b0, v - 1) ** 2 === 21) onDone() }} />
        <Slider name="b" label="Valor de b" min={1} max={6} value={b} onChange={(v) => { const n = Math.min(v, a - 1); setB(n); if (a * a - n * n === 21) onDone() }} />
        <Segmented label="Forma de la figura" value={view} onChange={setView} options={[{ id: 'l', label: 'En L' }, { id: 'r', label: 'Rectángulo' }]} />
      </>}
    />
  )
}

export const findSideScene = (c: number): FC<SceneProps> =>
  function FindSide({ onDone }) {
    const [b, setB] = useState(1)
    const hit = b * b === c
    return (
      <Scene
        stage={<DiffSquares a={6.4} b={b} t={hit ? 2 : 0} nums={false} texs={['x', String(b)]} frame={[10, 6.4]} />}
        readout={<><M>{hit ? `x^2-${c}=(x+${b})(x-${b})` : `${b}\\cdot ${b}=${b * b}`}</M>{!hit && <Note>{`la esquina debe medir $${c}$`}</Note>}</>}
        dock={<Slider name="\text{lado}" label="Lado de la esquina" min={1} max={5} value={b} onChange={(v) => { setB(v); if (v * v === c) (sfx.snap(), onDone()) }} />}
      />
    )
  }

/** Tarjetas para tocar: hay que encontrar todas las que cumplen. */
export const pickScene = (items: { tex: string; ok: boolean; why: string }[]): FC<SceneProps> =>
  function PickScene({ onDone }) {
    const [on, setOn] = useState<Record<number, boolean>>({})
    const [msg, setMsg] = useState('')
    const left = items.filter((t, i) => t.ok && !on[i]).length
    return (
      <Scene
        stage={
          <div className="picks">
            {items.map((t, i) => (
              <button
                key={i} type="button" className={`pick ${on[i] ? (t.ok ? 'yes' : 'not') : ''}`} aria-pressed={!!on[i]}
                onClick={() => {
                  const n = { ...on, [i]: true }
                  setOn(n)
                  setMsg(t.why)
                  if (on[i]) return
                  t.ok ? sfx.snap() : sfx.no()
                  if (items.every((x, k) => !x.ok || n[k])) onDone()
                }}
              ><Tex>{t.tex}</Tex></button>
            ))}
          </div>
        }
        readout={<Note>{msg || `Quedan ${left} por encontrar.`}</Note>}
      />
    )
  }

/* ── Factor común ──────────────────────────────────────── */
/** 6x + 12 como dos áreas fijas: al subir el alto compartido, el ancho se encoge. */
export const HeightScene: FC<SceneProps> = ({ onDone }) => {
  const [h, setH] = useState('2')
  const H = Number(h)
  const X = 1.5
  const [k1, k2] = [6 / H, 12 / H]
  const ok = Number.isInteger(k1) && Number.isInteger(k2)
  const w1 = k1 * X
  const t1 = ok ? monoTex(k1, 'x') : '1{,}5x'
  return (
    <Scene
      stage={
        <Stage w={10.5} h={6} max={58} shift={[(10.5 - w1 - k2) / 2, (6 - H) / 2]} label={`Dos rectángulos de alto ${H}`}>
          <Edge side="left" at={0} len={H} tone="ink" tex={h} />
          <Edge side="top" at={0} len={w1} tone={ok ? 'a' : 'n'} tex={t1} />
          <Edge side="top" at={w1} len={k2} tone="b" tex={String(k2)} />
          <Block x={0} y={0} w={w1} h={H} ny={H} kind="ab" tex="6x" />
          <Block x={w1} y={0} w={k2} h={H} ny={H} nx={k2} kind="b2" tex="12" />
        </Stage>
      }
      readout={<><M>{`6x+12=${H}\\,(${t1}+${k2})`}</M><Note>{H === 6 ? 'Ya no comparten nada más.' : ok ? 'Cabe justo. ¿Habrá uno más alto?' : 'Con 4 la $x$ queda partida: no cabe justo.'}</Note></>}
      dock={<Segmented label="Alto compartido" value={h} onChange={(v) => { setH(v); if (v === '6') onDone() }} options={['2', '3', '4', '6'].map((id) => ({ id, label: id }))} />}
    />
  )
}

export const CommonScene: FC<SceneProps> = ({ onDone }) => {
  const [n, setN] = useState('1')
  const [v, setV] = useState<'1' | 'x'>('1')
  const letter = v === 'x'
  const { loose, height, pieces: [a, b] } = commonLayout(Number(n), letter)
  const fits = a.whole && b.whole
  const go = (k: string, l: string) => { if (k === '3' && l === 'x') onDone() }
  const note = loose ? 'Elige un número y una letra.'
    : !fits ? 'Con $2$, el $9$ queda partido: no cabe justo.'
      : n === '3' && letter ? 'Dentro ya no queda nada en común.'
        : letter ? '¿Y los números? $6$ y $9$ comparten algo más.' : 'Vas bien. ¿Comparten también alguna letra?'
  return (
    <Scene
      stage={
        <Stage w={FRAME.w} h={FRAME.h} max={56} pad={[36, 12, 10, 52]} label={loose ? 'Dos áreas sueltas: 6x² y 9x' : `Las áreas 6x² y 9x con alto ${height}`}>
          <Edge side="left" at={a.y} off={a.x} len={a.h} tone="ink" tex={height} hidden={loose} />
          <Edge side="top" at={a.x} off={a.y} len={a.w} tone="a" tex={a.tex} hidden={loose} />
          <Edge side="top" at={b.x} off={b.y} len={b.w} tone={!b.whole ? 'n' : letter ? 'b' : 'a'} tex={b.tex} hidden={loose} />
          <Block x={a.x} y={a.y} w={a.w} h={a.h} kind="a2" tex="6x^2" />
          <Block x={b.x} y={b.y} w={b.w} h={b.h} kind="ab" tex="9x" />
        </Stage>
      }
      readout={<><M>{loose ? '6x^2+9x' : `6x^2+9x=${height}\\,(${a.tex}+${b.tex})`}</M><Note>{note}</Note></>}
      dock={<>
        <Segmented label="Número común" value={n} onChange={(k) => (setN(k), go(k, v))} options={['1', '2', '3'].map((id) => ({ id, label: id }))} />
        <Segmented label="Letra común" value={v} onChange={(l) => (setV(l), go(n, l))} options={[{ id: '1', label: 'sin letra' }, { id: 'x', label: <Tex>x</Tex>, aria: 'letra x' }]} />
      </>}
    />
  )
}

/* ── Trinomios con baldosas ────────────────────────────── */
/** Reparte b franjas entre la derecha y abajo hasta que las c unidades llenen la esquina. */
export const splitScene = (b: number, c: number, start = 0): FC<SceneProps> =>
  function SplitScene({ onDone }) {
    const [p, setP] = useState(start)
    const q = b - p
    const area = p * q
    const hit = area === c
    return (
      <Scene
        stage={<QuadBoard p={p} q={q} c={c} extent={b} max={44} />}
        readout={<>
          <M>{hit ? `x^2+${b}x+${c}=${p === q ? `(x+${p})^2` : `(x+${Math.max(p, q)})(x+${Math.min(p, q)})`}` : `\\AB{${p}}+\\AB{${q}}=${b}\\qquad \\AB{${p}}\\cdot\\AB{${q}}=${area}`}</M>
          {!hit && <Note>{area < c ? `sobran ${c - area} ${c - area === 1 ? 'unidad' : 'unidades'}` : `faltan ${area - c} ${area - c === 1 ? 'unidad' : 'unidades'}`}</Note>}
        </>}
        dock={<Slider name="\text{a la derecha}" label="Franjas a la derecha" min={0} max={b} value={p} onChange={(v) => { setP(v); if (v * (b - v) === c) (sfx.snap(), onDone()) }} />}
      />
    )
  }

export const CornerScene: FC<SceneProps> = ({ onDone }) => {
  const [c, setC] = useState(0)
  return (
    <Scene
      stage={<QuadBoard p={4} q={4} c={c} extent={4} max={50} />}
      readout={<M>{c === 16 ? 'x^2+8x+\\B{16}=(x+4)^2' : `x^2+8x+\\B{${c}}`}</M>}
      dock={<Slider name="\text{unidades}" label="Unidades en la esquina" min={0} max={20} value={c} onChange={(v) => { setC(v); if (v === 16) (sfx.snap(), onDone()) }} />}
    />
  )
}

export const pqScene = (b: number, c: number, p0: number, q0: number): FC<SceneProps> =>
  function PQScene({ onDone }) {
    const [p, setP] = useState(p0)
    const [q, setQ] = useState(q0)
    const [sOk, pOk] = [p + q === b, p * q === c]
    useEffect(() => { if (sOk && pOk) onDone() }, [sOk, pOk, onDone])
    const ch = (t: string, ok: boolean) => <span className={`check ${ok ? 'ok' : ''}`}>{ok && <Icon name="check" size={18} />}<Tex>{t}</Tex></span>
    const e = (n: number) => (n === 0 ? 'x' : `(x${sg(n)})`)
    return (
      <Scene
        stage={<QuadBoard p={p} q={q} extent={6} max={42} />}
        readout={sOk && pOk ? <M>{`x^2${b < 0 ? '' : '+'}${monoTex(b, 'x')}${sg(c)}=${e(p)}${e(q)}`}</M> : <>{ch(`\\text{suma }${p + q}\\;/\\;${b}`, sOk)}{ch(`\\text{producto }${p * q}\\;/\\;${c}`, pOk)}</>}
        dock={<>
          <Stepper name="p" label="Primer número" min={-6} max={6} value={p} onChange={setP} />
          <Stepper name="q" label="Segundo número" min={-6} max={6} value={q} onChange={setQ} />
        </>}
      />
    )
  }

export const pairsScene = (product: number, sum: number): FC<SceneProps> =>
  function PairsScene({ onDone }) {
    const [pick, setPick] = useState<string>()
    const hit = pairsOf(product).some(([a, b]) => pick === `${Math.max(a, b)},${Math.min(a, b)}` && a + b === sum)
    return (
      <Scene
        stage={<Pairs product={product} sum={sum} picked={pick} onPick={(a, b) => { setPick(`${a},${b}`); a + b === sum ? (sfx.snap(), onDone()) : sfx.no() }} />}
        readout={hit ? <M>{`${pick!.replace(',', '+')}=${sum}`.replace('+-', '-')}</M> : <Note>{pick ? `Esa suma no es $${sum}$. Prueba otra.` : 'Toca una pareja.'}</Note>}
      />
    )
  }

/* ── a distinto de 1 ───────────────────────────────────── */
export const DiagonalScene: FC<SceneProps> = ({ onDone }) => {
  const [d, setD] = useState<'1' | '2'>('1')
  const seen = useRef(new Set(['1']))
  const glow = d === '1' ? [[true, false], [false, true]] : [[false, true], [true, false]]
  return (
    <Scene
      stage={<AreaModel spec={areaOf([[1, 'x'], [3, '']], [[2, 'x'], [1, '']], { glow })} label="Rectángulo de dos x más uno por x más tres" max={62} />}
      readout={<M>{d === '1' ? '\\A{2x^2}\\cdot\\B{3}=6x^2' : '\\AB{x}\\cdot\\AB{6x}=6x^2'}</M>}
      dock={<Segmented label="Diagonal" value={d} onChange={(v) => { setD(v); seen.current.add(v); if (seen.current.size === 2) onDone() }} options={[{ id: '1', label: 'Azul y amarilla' }, { id: '2', label: 'Las dos verdes' }]} />}
    />
  )
}

/** Método completo: partir el término del medio y leer los lados. */
export const acScene = (a: number, b: number, c: number): FC<SceneProps> =>
  function AcScene({ onDone }) {
    const [pick, setPick] = useState<[number, number] | null>(null)
    const [sides, setSides] = useState(false)
    const hit = !!pick && pick[0] + pick[1] === b
    useEffect(() => {
      if (!hit) return
      const t = setTimeout(() => (setSides(true), sfx.snap(), onDone()), 1100)
      return () => clearTimeout(t)
    }, [hit, onDone])
    const f = factorQuadratic(a, b, c)!
    const [rows, cols]: [Term[], Term[]] = [[[f.left[0], 'x'], [f.left[1], '']], [[f.right[0], 'x'], [f.right[1], '']]]
    const unknown = [!sides, !sides]
    return (
      <Scene
        stage={
          <div className="duo">
            <AreaModel spec={areaOf(rows, cols, { hidden: hit ? undefined : [[false, true], [true, false]], hideCols: unknown, hideRows: unknown })} label="Rectángulo con lados por descubrir" max={56} />
            <Pairs product={a * c} sum={b} picked={pick ? pick.join() : undefined} onPick={(p, q) => { if (hit) return; setPick([p, q]); p + q === b ? sfx.snap() : sfx.no() }} />
          </div>
        }
        readout={sides
          ? <M>{`${a}x^2+${b}x+${c}=(${monoTex(rows[0][0], 'x')}+${rows[1][0]})(${monoTex(cols[0][0], 'x')}+${cols[1][0]})`}</M>
          : <Note>{hit ? 'Ahora lee qué comparte cada fila y cada columna…' : pick ? `Suman $${pick[0] + pick[1]}$ y necesitamos $${b}$.` : `Elige la pareja que suma $${b}$.`}</Note>}
      />
    )
  }

/* ── Agrupación ────────────────────────────────────────── */
export const swapScene = (cells0: Term[], final: string): FC<SceneProps> =>
  function SwapScene({ onDone }) {
    const [order, setOrder] = useState([0, 1, 2, 3])
    const [sel, setSel] = useState<number | null>(null)
    const t = order.map((i) => cells0[i])
    const common = (x: Term, y: Term): Term => [gcdOf([x[0], y[0]]), commonVars(new Map([[x[1], 1], [y[1], 1]]))]
    const rows = [common(t[0], t[1]), common(t[2], t[3])]
    const cols = [common(t[0], t[2]), common(t[1], t[3])]
    const ok = [0, 1, 2, 3].every((k) => {
      const [c, v] = times(rows[k >> 1], cols[k & 1])
      return c === t[k][0] && v === t[k][1]
    })
    useEffect(() => { if (ok) (sfx.snap(), onDone()) }, [ok, onDone])
    const swap = (i: number, j: number) => {
      setSel(null)
      if (i === j) return
      sfx.snap()
      setOrder((o) => o.map((v, k) => (k === i ? o[j] : k === j ? o[i] : v)))
    }
    const g = ok ? 0 : 0.35
    const W = [3.9, 2.5]
    const H = [3.2, 2.3]
    const E = ({ s, k }: { s: 'top' | 'left'; k: number }) => {
      const c = s === 'top' ? cols[k] : rows[k]
      const one = c[0] === 1 && c[1] === ''
      const D = s === 'top' ? W : H
      return <Edge side={s} at={k ? D[0] + g : 0} len={D[k]} tone={one ? 'n' : k ? 'b' : 'a'} tex={one ? '\\text{nada}' : monoTex(...c)} />
    }
    return (
      <Scene
        stage={
          <Stage w={W[0] + W[1] + 0.35} h={H[0] + H[1] + 0.35} max={62} pad={[38, 12, 8, 62]} label="Cuatro áreas en una cuadrícula de dos por dos">
            <E s="top" k={0} /><E s="top" k={1} /><E s="left" k={0} /><E s="left" k={1} />
            {cells0.map((c, id) => {
              const k = order.indexOf(id)
              const [r, j] = [k >> 1, k & 1]
              return (
                <Piece
                  key={id} x={j ? W[0] + g : 0} y={r ? H[0] + g : 0} w={W[j]} h={H[r]} kind={k === 0 ? 'a2' : k === 3 ? 'b2' : 'ab'} tex={monoTex(...c)} glow={sel === k} enabled={!ok} aria={`Área ${monoTex(...c)}: elígela para intercambiar`}
                  onTap={() => (sel === null ? (sfx.tick(), setSel(k)) : swap(sel, k))}
                  onDrop={(cx, cy) => swap(k, (cy > H[0] ? 2 : 0) + (cx > W[0] ? 1 : 0))}
                />
              )
            })}
          </Stage>
        }
        readout={ok ? <M>{final}</M> : <Note>{sel === null ? 'Arrastra una pieza sobre otra para intercambiarlas.' : 'Ahora toca la pieza con la que la cambias.'}</Note>}
      />
    )
  }

/* ── El mapa ───────────────────────────────────────────── */
const GOALS: Region[] = ['perfecto', 'diferencia', 'comun']
export const expanded = (p: number, q: number) => {
  const [b, c] = [p + q, p * q]
  return `x^2${b ? (b > 0 ? '+' : '') + monoTex(b, 'x') : ''}${c ? sg(c) : ''}`
}
export const factored = (p: number, q: number) => {
  const f = (n: number) => (n === 0 ? 'x' : `(x${sg(n)})`)
  if (p === q) return p === 0 ? 'x^2' : `${f(p)}^2`
  return p === 0 || q === 0 ? `x${f(p || q)}` : f(p) + f(q)
}
export const MapScene: FC<SceneProps> = ({ onDone }) => {
  const [[p, q], set] = useState<[number, number]>([3, 2])
  const [seen, setSeen] = useState<Set<Region>>(new Set())
  const reg = regionOf(p, q)
  const go = (a: number, b: number) => {
    set([a, b])
    const r = regionOf(a, b)
    if (GOALS.includes(r) && !seen.has(r)) {
      sfx.ok(seen.size)
      const n = new Set(seen).add(r)
      setSeen(n)
      if (n.size === GOALS.length) onDone()
    }
  }
  return (
    <Scene
      stage={
        <div className="duo map">
          <PQMap p={p} q={q} onChange={go} seen={seen} />
          <QuadBoard p={p} q={q} extent={6} max={30} />
        </div>
      }
      readout={<>
        <M>{`${factored(p, q)}=${expanded(p, q)}`}</M>
        <span className="found">{GOALS.map((g) => <span key={g} className={`check ${seen.has(g) ? 'ok' : ''} ${reg === g ? 'now' : ''}`}>{seen.has(g) && <Icon name="check" size={18} />}{REGION[g].name}</span>)}</span>
      </>}
    />
  )
}

/** Figura que acompaña una pregunta; puede completarse al acertar. */
export const still = (node: (done: boolean) => ReactNode, readout?: string): FC<SceneProps> =>
  function Still({ done }) {
    return <Scene size="sm" stage={node(done)} readout={readout ? <M>{readout}</M> : undefined} />
  }
