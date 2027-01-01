import { Block, Stage, useU } from './Stage'

export interface Pan { x: number; u: number }

/**
 * Balanza honesta: se inclina según el peso real de cada lado (cada x pesa `val`).
 * Tocar una pieza la quita de su plato.
 */
export function Balance({ L, R, val, onTake, fit, max = 46 }: { L: Pan; R: Pan; val: number; onTake?: (side: 'L' | 'R', what: 'x' | 'u') => void; fit?: 'box' | 'width'; max?: number }) {
  const diff = L.x * val + L.u - (R.x * val + R.u)
  const ang = Math.max(-9, Math.min(9, diff * 2.6))
  return (
    <Stage w={16} h={8.9} max={max} fit={fit} pad={[6, 6, 6, 6]} label={`Balanza ${diff === 0 ? 'en equilibrio' : diff > 0 ? 'inclinada a la izquierda' : 'inclinada a la derecha'}`}>
      <Beam ang={ang} />
      <PanView side="L" pan={L} ang={ang} onTake={onTake} />
      <PanView side="R" pan={R} ang={ang} onTake={onTake} />
    </Stage>
  )
}

const ARM = 4.15
const PIVOT = { x: 8, y: 5.9 }

function Beam({ ang }: { ang: number }) {
  const u = useU()
  return (
    <>
      <svg className="bal-stand" width={4 * u} height={3 * u} viewBox="0 0 4 3" style={{ left: 6 * u, top: 5.9 * u }} aria-hidden="true">
        <path d="M2 0 2.900 2.700H1.100z" fill="var(--ink)" />
        <rect x=".5" y="2.620" width="3" height=".3" rx=".15" fill="var(--ink)" />
      </svg>
      <div className="bal-beam" style={{ width: 2 * ARM * u, height: 0.26 * u, left: (PIVOT.x - ARM) * u, top: (PIVOT.y - 0.13) * u, borderRadius: u, transform: `rotate(${-ang}deg)` }} />
      <div className="bal-pin" style={{ width: 0.62 * u, height: 0.62 * u, left: (PIVOT.x - 0.31) * u, top: (PIVOT.y - 0.31) * u }} />
    </>
  )
}

function PanView({ side, pan, ang, onTake }: { side: 'L' | 'R'; pan: Pan; ang: number; onTake?: (s: 'L' | 'R', w: 'x' | 'u') => void }) {
  const u = useU()
  const s = side === 'L' ? -1 : 1
  const rad = (ang * Math.PI) / 180
  const cx = PIVOT.x + s * ARM * Math.cos(rad)
  const cy = PIVOT.y - s * ARM * Math.sin(rad)
  const W = 7
  const per = 6
  const place = side === 'L' ? 'izquierdo' : 'derecho'
  const unitRows = Math.ceil(pan.u / per)
  const bags = Array.from({ length: pan.x })
  const xw = Math.min(2, 6.4 / Math.max(1, pan.x) - 0.15)
  return (
    <div className="bal-pan" style={{ transform: `translate(${(cx - W / 2) * u}px, ${(cy - 0.78) * u}px)`, width: W * u }}>
      <div className="bal-post" style={{ left: (W / 2 - 0.11) * u, width: 0.22 * u, height: 0.8 * u, top: 0 }} />
      <div className="bal-dish" style={{ height: 0.3 * u, borderRadius: u }} />
      {Array.from({ length: pan.u }, (_, i) => (
        <Block
          key={`u${i}`} x={0.38 + (i % per) * 1.06} y={-(Math.floor(i / per) + 1) * 1.04} w={1} h={1} kind="b2" tex="1" className="unit"
          onClick={onTake ? () => onTake(side, 'u') : undefined} aria={onTake ? `Quitar una unidad del plato ${place}` : undefined}
        />
      ))}
      {bags.map((_, i) => (
        <Block
          key={`x${i}`} x={W / 2 - (pan.x * (xw + 0.15)) / 2 + i * (xw + 0.15)} y={-unitRows * 1.04 - 1.55} w={xw} h={1.5} kind="ab" tex="x"
          onClick={onTake ? () => onTake(side, 'x') : undefined} aria={onTake ? `Quitar una x del plato ${place}` : undefined}
        />
      ))}
    </div>
  )
}
