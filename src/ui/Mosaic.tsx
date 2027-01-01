import { memo } from 'react'

/** Diseños de baldosa hidráulica sobre 20 × 20. f = fondo, d = dibujo, t = detalle. */
const DESIGNS: ((d: string, t: string) => React.ReactNode)[] = [
  (d, t) => <><path d="M0 0H20A20 20 0 0 1 0 20Z" fill={d} /><path d="M0 0H9A9 9 0 0 1 0 9Z" fill={t} /></>,
  (d, t) => <><path d="M0 0L20 0L0 20Z" fill={d} /><rect x="2.500" y="2.500" width="5" height="5" fill={t} /></>,
  (d, t) => <><path d="M0 0Q18 2 20 20Q2 18 0 0Z" fill={d} /><circle cx="10" cy="10" r="2.600" fill={t} /></>,
  (d, t) => <><path d="M0 10A10 10 0 0 0 10 0H0ZM20 10A10 10 0 0 0 10 20H20Z" fill={d} /><path d="M0 4A4 4 0 0 0 4 0H0ZM20 16A4 4 0 0 0 16 20H20Z" fill={t} /></>,
  (d, t) => <><path d="M10 0L20 10L10 20L0 10Z" fill={d} /><path d="M10 6L14 10L10 14L6 10Z" fill={t} /></>,
  (d, t) => <><path d="M0 0H20V6A10 10 0 0 1 0 6Z" fill={d} /><circle cx="10" cy="5" r="3.400" fill={t} /></>,
]
const PALETTE: Record<string, [string, string, string]> = {
  1: ['var(--paper-2)', 'var(--a)', 'var(--b)'],
  2: ['var(--b)', 'var(--a)', 'var(--paper-2)'],
  3: ['var(--ab)', 'var(--b)', 'var(--a)'],
}
const CODES = 'vsdbcfqtxygp'

export const MosaicTile = memo(function MosaicTile({ code, i, cols = 12, className }: { code: string; i: number; cols?: number; className?: string }) {
  const k = Math.max(0, CODES.indexOf(code[0]))
  const [f, d, t] = PALETTE[code[1]] ?? PALETTE[1]
  const col = i % cols
  const rot = ((col % 2) + (Math.floor(i / cols) % 2) * (col % 2 ? 1 : 3)) * 90
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <rect width="20" height="20" fill={f} />
      <g transform={`rotate(${rot} 10 10)`}>{DESIGNS[k % DESIGNS.length](d, t)}</g>
    </svg>
  )
})

/** El muro: una baldosa por cada ejercicio resuelto. */
export function Mosaic({ tiles, cols = 12, rows = 4 }: { tiles: string[]; cols?: number; rows?: number }) {
  const max = cols * rows
  const start = Math.max(0, Math.ceil((tiles.length + 1 - max) / cols) * cols)
  const shown = tiles.slice(start)
  return (
    <div className="mosaic" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} role="img" aria-label={`Mosaico con ${tiles.length} baldosas`}>
      {shown.map((c, i) => <MosaicTile key={start + i} code={c} i={start + i} cols={cols} />)}
      {Array.from({ length: Math.max(0, max - shown.length) }, (_, k) => {
        // lo que falta se insinúa: así se ve hacia dónde crece el muro
        const i = start + shown.length + k
        return <MosaicTile key={`e${i}`} code={CODES[(i * 7 + Math.floor(i / cols) * 3) % CODES.length] + '2'} i={i} cols={cols} className="later" />
      })}
    </div>
  )
}
