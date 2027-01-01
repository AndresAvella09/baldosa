import { Block, Edge, Stage, type Kind } from './Stage'

/** Un tramo de lado: cuánto mide, cómo se llama y de qué color es. */
export interface Seg {
  tex: string
  size: number
  tone: 'a' | 'b'
  neg?: boolean
  /** Número de piezas iguales dentro del tramo. */
  n?: number
}

export interface AreaSpec {
  cols: Seg[]
  rows: Seg[]
  /** Etiqueta de cada celda, por filas. null = sin etiqueta. */
  cells: (string | null)[][]
  /** Celdas ocultas (huecos punteados). */
  hidden?: boolean[][]
  /** Lados desconocidos. */
  hideCols?: boolean[]
  hideRows?: boolean[]
  /** Celdas resaltadas. */
  glow?: boolean[][]
  /** Verdadero si las medidas no están a escala; la figura lo avisa. */
  approx?: boolean
}

export const mix = (r: Seg['tone'], c: Seg['tone']): Kind => (r === 'a' && c === 'a' ? 'a2' : r === 'b' && c === 'b' ? 'b2' : 'ab')
const starts = (s: Seg[], gap = 0) => s.reduce<number[]>((acc, _, i) => [...acc, i === 0 ? 0 : acc[i - 1] + s[i - 1].size + gap], [])
const sum = (s: Seg[]) => s.reduce((a, b) => a + b.size, 0)

interface Props {
  spec: AreaSpec
  label: string
  max?: number
  gap?: number
  fit?: 'box' | 'width'
  onCell?: (r: number, c: number) => void
  seams?: boolean
  /** Dimensiones fijas del escenario, para que la escala no salte al cambiar medidas. */
  frame?: [number, number]
}

/** El rectángulo de toda la app: ancho × alto = suma de sus partes. */
export function AreaModel({ spec, label, max = 58, gap = 0, fit = 'box', onCell, seams, frame }: Props) {
  const { cols, rows, cells, hidden, hideCols, hideRows, glow } = spec
  const xs = starts(cols, gap)
  const ys = starts(rows, gap)
  const w = frame?.[0] ?? sum(cols) + gap * (cols.length - 1)
  const h = frame?.[1] ?? sum(rows) + gap * (rows.length - 1)
  const shift: [number, number] | undefined = frame && [(w - sum(cols)) / 2, (h - sum(rows)) / 2]
  return (
    <Stage w={w} h={h} max={max} fit={fit} label={label} shift={shift} pad={[38, 10, spec.approx ? 34 : 8, 54]}>
      {spec.approx && <small className="approx">Esquema: no está a escala</small>}
      {cols.map((c, j) => (
        <Edge key={`c${j}`} side="top" at={xs[j]} len={c.size} tone={c.neg ? 'n' : c.tone} tex={hideCols?.[j] ? '?' : c.tex} />
      ))}
      {rows.map((r, i) => (
        <Edge key={`r${i}`} side="left" at={ys[i]} len={r.size} tone={r.neg ? 'n' : r.tone} tex={hideRows?.[i] ? '?' : r.tex} />
      ))}
      {rows.map((r, i) =>
        cols.map((c, j) => {
          const off = hidden?.[i]?.[j]
          const t = cells[i]?.[j]
          return (
            <Block
              key={`${i}-${j}`} x={xs[j]} y={ys[i]} w={c.size} h={r.size} kind={mix(r.tone, c.tone)} neg={!!c.neg !== !!r.neg}
              ghost={off} glow={glow?.[i]?.[j]} tex={off ? (onCell ? '?' : undefined) : (t ?? undefined)}
              nx={seams ? c.n : 1} ny={seams ? r.n : 1}
              onClick={onCell && off ? () => onCell(i, j) : undefined}
              aria={onCell && off ? `Descubrir el área de la fila ${i + 1}, columna ${j + 1}` : undefined}
            />
          )
        }),
      )}
    </Stage>
  )
}
