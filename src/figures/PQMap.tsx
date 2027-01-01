import { useRef, type PointerEvent as RPE } from 'react'
import { sfx } from '@/ui/sound'
import { fmt } from '@/ui/controls'

export type Region = 'nada' | 'comun' | 'perfecto' | 'diferencia' | 'general'
export function regionOf(p: number, q: number): Region {
  if (p === 0 && q === 0) return 'nada'
  if (p === 0 || q === 0) return 'comun'
  if (p === q) return 'perfecto'
  if (p === -q) return 'diferencia'
  return 'general'
}
export const REGION: Record<Region, { name: string; text: string }> = {
  nada: { name: 'El cuadrado solo', text: 'Con $p=0$ y $q=0$ queda $x\\cdot x=x^2$. Es el punto de partida.' },
  comun: { name: 'Factor común', text: 'Uno de los números es cero, así que un lado es $x$ a secas: $x(x+p)$.' },
  perfecto: { name: 'Trinomio cuadrado perfecto', text: 'Los dos números son iguales: el rectángulo es un cuadrado.' },
  diferencia: { name: 'Diferencia de cuadrados', text: 'Los números son opuestos: las franjas se cancelan y no queda término en $x$.' },
  general: { name: 'Trinomio general', text: 'Dos números distintos. Su suma va con $x$ y su producto va solo.' },
}

const N = 6
const S = 46
const V = (N + 0.75) * S

/** Plano (p, q): cada punto es un producto (x+p)(x+q). Los casos famosos son sus rectas especiales. */
export function PQMap({ p, q, onChange, curves = false, seen }: { p: number; q: number; onChange: (p: number, q: number) => void; curves?: boolean; seen?: Set<Region> }) {
  const ref = useRef<SVGSVGElement>(null)
  const clamp = (n: number) => Math.max(-N, Math.min(N, n))
  const set = (a: number, b: number) => {
    const [x, y] = [clamp(a), clamp(b)]
    if (x !== p || y !== q) (sfx.tick(), onChange(x, y))
  }
  const move = (e: RPE<SVGSVGElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = ref.current!.getBoundingClientRect()
    const k = (2 * V) / r.width
    set(Math.round(((e.clientX - r.left) * k - V) / S), Math.round(-((e.clientY - r.top) * k - V) / S))
  }
  const reg = regionOf(p, q)
  const end = (N + 0.45) * S
  const lab = (r: Region) => `pq-line ${reg === r ? 'on' : ''} ${seen?.has(r) ? 'seen' : ''}`
  const hyper = (c: number, sign: 1 | -1) => {
    const pts: string[] = []
    for (let i = 0; i <= 80; i++) {
      const lo = Math.abs(c) / (N + 0.6)
      const t = lo * ((N + 0.6) / lo) ** (i / 80)
      pts.push(`${(sign * t * S).toFixed(1)},${(-(c / (sign * t)) * S).toFixed(1)}`)
    }
    return `M${pts.join('L')}`
  }
  return (
    <svg
      ref={ref} className="pqmap" viewBox={`${-V} ${-V} ${2 * V} ${2 * V}`} role="application" tabIndex={0}
      aria-label={`Mapa de p y q. Punto en p = ${fmt(p)}, q = ${fmt(q)}: ${REGION[reg].name}. Muévelo con las flechas.`}
      onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), move(e))} onPointerMove={move}
      onKeyDown={(e) => {
        const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, number[]>)[e.key]
        if (d) (e.preventDefault(), set(p + d[0], q + d[1]))
      }}
    >
      {Array.from({ length: 2 * N + 1 }, (_, i) => i - N).map((i) => (
        <g key={i} className="pq-grid">
          <line x1={i * S} x2={i * S} y1={-N * S} y2={N * S} />
          <line y1={i * S} y2={i * S} x1={-N * S} x2={N * S} />
        </g>
      ))}
      <g className={lab('comun')}><line x1={-end} x2={end} y1={0} y2={0} /><line y1={-end} y2={end} x1={0} x2={0} /></g>
      <g className={lab('perfecto')}><line x1={-end} y1={end} x2={end} y2={-end} /></g>
      <g className={lab('diferencia')}><line x1={-end} y1={-end} x2={end} y2={end} /></g>
      <text className="pq-name" transform={`translate(${3.6 * S} ${-3.6 * S - 10}) rotate(-45)`}>p = q</text>
      <text className="pq-name" transform={`translate(${-3.6 * S} ${-3.6 * S - 10}) rotate(45)`}>p = −q</text>
      <text className="pq-axis" x={end + 4} y={-10} textAnchor="end">p</text>
      <text className="pq-axis" x={12} y={-end + 12}>q</text>
      {curves && (
        <g className="pq-curves">
          <line className="sum" x1={(p + q - N - 0.5) * S} y1={-(N + 0.5) * S} x2={(p + q + N + 0.5) * S} y2={(N + 0.5) * S} />
          {p * q !== 0 && <><path className="prod" d={hyper(p * q, 1)} /><path className="prod" d={hyper(p * q, -1)} /></>}
          <circle className="twin" cx={q * S} cy={-p * S} r={9} />
        </g>
      )}
      <g className="pq-dot" style={{ transform: `translate(${p * S}px, ${-q * S}px)` }}>
        <circle r={26} className="halo" /><rect x={-13} y={-13} width={26} height={26} rx={7} />
      </g>
    </svg>
  )
}
