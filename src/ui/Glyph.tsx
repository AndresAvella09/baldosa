import type { ReactNode } from 'react'

type C = 'A' | 'B' | 'G' | 'N' | 'V'
/** Rectángulos sobre una cuadrícula de 24: x, y, ancho, alto, color. */
type R = [number, number, number, number, C]
const SETS: Record<string, R[]> = {
  train: [[1, 9, 12, 6, 'G'], [14, 9, 4, 6, 'B'], [19, 9, 4, 6, 'B']],
  sort: [[2, 2, 11, 11, 'A'], [15, 2, 4, 11, 'G'], [2, 16, 5, 5, 'B'], [9, 16, 5, 5, 'B'], [16, 16, 5, 5, 'B']],
  grid: [[2, 3, 12, 9, 'A'], [15, 3, 7, 9, 'G'], [2, 13, 12, 8, 'G'], [15, 13, 7, 8, 'B']],
  square: [[2, 2, 13, 13, 'A'], [16, 2, 6, 13, 'G'], [2, 16, 13, 6, 'G'], [16, 16, 6, 6, 'B']],
  minus: [[2, 2, 13, 13, 'A'], [16, 2, 6, 13, 'N'], [2, 16, 13, 6, 'N'], [16, 16, 6, 6, 'B']],
  ell: [[2, 2, 20, 12, 'A'], [2, 15, 12, 7, 'A'], [15, 15, 7, 7, 'V']],
  ell2: [[1, 6, 15, 12, 'A'], [17, 6, 6, 12, 'A']],
  common: [[1, 7, 12, 10, 'G'], [14, 7, 9, 10, 'B']],
  perfect: [[2, 2, 10, 10, 'A'], [13, 2, 2.5, 10, 'G'], [16.25, 2, 2.5, 10, 'G'], [19.5, 2, 2.5, 10, 'G'], [2, 13, 10, 2.5, 'G'], [2, 16.25, 10, 2.5, 'G'], [2, 19.5, 10, 2.5, 'G'], [13, 13, 9, 9, 'B']],
  tri: [[2, 2, 10, 10, 'A'], [13, 2, 2.5, 10, 'G'], [16.25, 2, 2.5, 10, 'G'], [19.5, 2, 2.5, 10, 'G'], [2, 13, 10, 4, 'G'], [2, 18, 10, 4, 'G'], [13, 13, 9, 4, 'B'], [13, 18, 9, 4, 'B']],
  diag: [[1, 2, 9, 12, 'A'], [11, 2, 9, 12, 'A'], [21, 2, 2.5, 12, 'G'], [1, 15, 9, 7, 'G'], [11, 15, 9, 7, 'G'], [21, 15, 2.5, 7, 'B']],
  group: [[1, 1, 11, 11, 'A'], [15, 2, 8, 9, 'G'], [2, 15, 9, 8, 'G'], [14, 14, 9, 9, 'B']],
  build: [[1, 1, 8, 8, 'A'], [10, 1, 8, 8, 'A'], [19, 1, 4, 8, 'G'], [1, 10, 8, 4, 'G'], [10, 10, 8, 4, 'G'], [19, 10, 4, 4, 'B'], [1, 15, 8, 4, 'G'], [10, 15, 8, 4, 'G'], [19, 15, 4, 4, 'B']],
}
const col: Record<C, string> = { A: 'var(--a)', B: 'var(--b)', G: 'var(--ab)', N: 'var(--n)', V: 'none' }
const line = { fill: 'none', stroke: 'var(--ink)', strokeWidth: 1.3, strokeLinecap: 'round' } as const

const EXTRA: Record<string, ReactNode> = {
  map: (
    <>
      <path d="M2 12h20M12 2v20M4 20 20 4M4 4l16 16" {...line} opacity={0.55} />
      <rect x={14} y={5} width={5} height={5} rx={1.3} fill="var(--a)" /><rect x={5} y={14} width={5} height={5} rx={1.3} fill="var(--ab)" /><rect x={9.5} y={9.5} width={5} height={5} rx={1.3} fill="var(--b)" />
    </>
  ),
  cut: (
    <>
      <rect x={1} y={4} width={9.5} height={16} rx={1.4} fill="var(--a)" /><rect x={13.5} y={4} width={9.5} height={16} rx={1.4} fill="var(--ab)" />
      <path d="M12 1.500v21" {...line} strokeDasharray="2 2.400" />
    </>
  ),
  trig: (
    <>
      <circle cx={12} cy={12} r={9.5} {...line} /><path d="M12 12 18.700 5.300V12z" fill="var(--a)" /><path d="M2.500 12h19" {...line} />
    </>
  ),
  calc: (
    <>
      {[3, 6.5, 10, 13.500, 17].map((h, i) => <rect key={i} x={2 + i * 4} y={22 - h} width={3.4} height={h} rx={0.8} fill={i % 2 ? 'var(--ab)' : 'var(--a)'} />)}
      <path d="M2 19.500C9 17 15 12 22 3" {...line} />
    </>
  ),
  ode: (
    <>
      {[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => <path key={`${i}${j}`} d="M-1.800 0h3.600" transform={`translate(${3.500 + i * 5.700} ${3.500 + j * 5.700}) rotate(${(j - 1.5) * -38})`} {...line} stroke="var(--ink-2)" />))}
      <path d="M2 21C7 21 8 4 22 3" {...line} stroke="var(--a)" strokeWidth={2.2} />
    </>
  ),
}

export function Glyph({ name, size = 48 }: { name: string; size?: number }) {
  return (
    <svg className="glyph" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {EXTRA[name] ?? SETS[name]?.map(([x, y, w, h, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx={Math.min(1.4, Math.min(w, h) / 4)} fill={col[c]} {...(c === 'V' ? { stroke: 'var(--ink-2)', strokeWidth: 1, strokeDasharray: '2 1.600' } : {})} />
      ))}
    </svg>
  )
}

export const Logo = ({ size = 30 }: { size?: number }) => <Glyph name="square" size={size} />
