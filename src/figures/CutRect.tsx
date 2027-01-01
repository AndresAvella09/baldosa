import { type PointerEvent as RPE } from 'react'
import { Block, Edge, Stage, useU, type Kind } from './Stage'
import { sfx } from '@/ui/sound'
import { fmt } from '@/ui/controls'

export interface Cuts { W: number; H: number; cx: number[]; cy: number[] }

export const parts = (total: number, cuts: number[]) => {
  const c = [0, ...[...cuts].sort((a, b) => a - b), total]
  return c.slice(1).map((v, i) => ({ at: c[i], len: v - c[i] }))
}

/** Rectángulo de números con cortes que se arrastran. El área total nunca cambia. */
export function CutRect({ W, H, cx, cy, onCx, onCy, gap = 0, max = 52, names, kinds }: Cuts & {
  onCx?: (i: number, v: number) => void; onCy?: (i: number, v: number) => void; gap?: number; max?: number
  names?: (r: number, c: number, w: number, h: number) => string; kinds?: (r: number, c: number) => Kind
}) {
  const cols = parts(W, cx)
  const rows = parts(H, cy)
  return (
    <Stage w={W + gap * (cols.length - 1)} h={H + gap * (rows.length - 1)} max={max} pad={[38, 22, 24, 46]} label={`Rectángulo de ${W} por ${H} con cortes`}>
      {cols.map((c, j) => <Edge key={`c${j}`} side="top" at={c.at + gap * j} len={c.len} tex={String(c.len)} tone={j % 2 ? 'b' : 'a'} />)}
      {rows.map((r, i) => <Edge key={`r${i}`} side="left" at={r.at + gap * i} len={r.len} tex={String(r.len)} tone={i % 2 ? 'b' : 'a'} />)}
      {rows.map((r, i) =>
        cols.map((c, j) => (
          <Block
            key={`${i}-${j}`} x={c.at + gap * j} y={r.at + gap * i} w={c.len} h={r.len} nx={c.len} ny={r.len}
            kind={kinds?.(i, j) ?? (i % 2 === 0 && j % 2 === 0 ? 'a2' : i % 2 && j % 2 ? 'b2' : 'ab')}
            tex={c.len && r.len ? (names?.(i, j, c.len, r.len) ?? String(c.len * r.len)) : undefined}
          />
        )),
      )}
      {onCx && cx.map((v, i) => <CutHandle key={`hx${i}`} axis="x" v={v} max={W} other={H + gap * (rows.length - 1)} shift={gap * (rank(cx, i) + 0.5)} onChange={(n) => onCx(i, n)} />)}
      {onCy && cy.map((v, i) => <CutHandle key={`hy${i}`} axis="y" v={v} max={H} other={W + gap * (cols.length - 1)} shift={gap * (rank(cy, i) + 0.5)} onChange={(n) => onCy(i, n)} />)}
    </Stage>
  )
}
const rank = (xs: number[], i: number) => xs.filter((v, k) => v < xs[i] || (v === xs[i] && k < i)).length

/** Tijera de vidrio: se arrastra o se mueve con las flechas del teclado. */
export function CutHandle({ axis, v, max, other, shift = 0, onChange, min = 0 }: { axis: 'x' | 'y'; v: number; min?: number; max: number; other: number; shift?: number; onChange: (n: number) => void }) {
  const u = useU()
  const set = (n: number) => {
    const c = Math.max(min, Math.min(max, n))
    if (c !== v) (sfx.tick(), onChange(c))
  }
  const move = (e: RPE<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const box = e.currentTarget.parentElement!.getBoundingClientRect()
    set(Math.round((axis === 'x' ? e.clientX - box.left : e.clientY - box.top) / u - shift))
  }
  const pos = (v + shift) * u
  return (
    <div
      role="slider" tabIndex={0} aria-label={axis === 'x' ? 'Corte vertical' : 'Corte horizontal'} aria-valuemin={min} aria-valuemax={max} aria-valuenow={v} aria-valuetext={fmt(v)}
      className={`cut cut-${axis}`}
      style={axis === 'x' ? { height: other * u, transform: `translateX(${pos}px)` } : { width: other * u, transform: `translateY(${pos}px)` }}
      onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
      onPointerMove={move}
      onKeyDown={(e) => {
        const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]
        if (d) (e.preventDefault(), set(v + d))
      }}
    ><i /><b /></div>
  )
}
