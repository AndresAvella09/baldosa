import { Block, Edge, Piece, Stage } from './Stage'

const n2 = (v: number) => String(v)

/** (a+b)²: cuadrado con sus cuatro partes. */
export function PlusSquare({ a, b, frame, nums = false, gap = 0, max = 54, onlySquares = false }: { a: number; b: number; frame: number; nums?: boolean; gap?: number; max?: number; onlySquares?: boolean }) {
  return (
    <Stage w={frame + gap} h={frame + gap} max={max} shift={[(frame - a - b) / 2, (frame - a - b) / 2]} label={`Cuadrado de lado ${a} más ${b}`}>
      <Edge side="top" at={0} len={a} tone="a" tex={nums ? n2(a) : 'a'} />
      <Edge side="top" at={a + gap} len={b} tone="b" tex={nums ? n2(b) : 'b'} />
      <Edge side="left" at={0} len={a} tone="a" tex={nums ? n2(a) : 'a'} />
      <Edge side="left" at={a + gap} len={b} tone="b" tex={nums ? n2(b) : 'b'} />
      <Block x={0} y={0} w={a} h={a} kind="a2" tex={nums ? n2(a * a) : 'a^2'} />
      <Block x={a + gap} y={0} w={b} h={a} kind="ab" ghost={onlySquares} tex={onlySquares ? (nums && b ? '?' : undefined) : nums ? n2(a * b) : 'ab'} />
      <Block x={0} y={a + gap} w={a} h={b} kind="ab" ghost={onlySquares} tex={onlySquares ? (nums && b ? '?' : undefined) : nums ? n2(a * b) : 'ab'} />
      <Block x={a + gap} y={a + gap} w={b} h={b} kind="b2" tex={nums ? n2(b * b) : 'b^2'} />
    </Stage>
  )
}

/**
 * (a−b)²: del cuadrado a² se quitan dos franjas a×b. La esquina b² se va dos veces,
 * queda debiéndose una, y hay que devolverla.
 * stage: 0 entero · 1 una franja menos · 2 dos franjas menos (deuda en la esquina) · 3 llega b² · 4 resultado.
 */
export function MinusSquare({ a, b, stage, nums = false, frame, max = 54 }: { a: number; b: number; stage: number; nums?: boolean; frame?: number; max?: number }) {
  const F = frame ?? a
  const d = a - b
  const lab = (t: string, v: number) => (nums ? n2(v) : t)
  const out = a + 0.7
  return (
    <Stage w={F + 0.7 + b} h={F + 0.7 + b} max={max} shift={[(F - a) / 2, (F - a) / 2]} label={`Cuadrado de lado ${a} al que se le quitan dos franjas de ancho ${b}`}>
      <Edge side="top" at={0} len={a} tone="a" tex={lab('a', a)} hidden={stage >= 1} />
      <Edge side="left" at={0} len={a} tone="a" tex={lab('a', a)} hidden={stage >= 2} />
      <Edge side="top" at={0} len={d} tone="a" tex={lab('a-b', d)} hidden={stage < 1} />
      <Edge side="top" at={out} len={b} tone="b" tex={lab('b', b)} hidden={stage < 1} />
      <Edge side="left" at={0} len={d} tone="a" tex={lab('a-b', d)} hidden={stage < 2} />
      <Edge side="left" at={out} len={b} tone="b" tex={lab('b', b)} hidden={stage < 2} />
      <Block x={0} y={0} w={a} h={a} kind="a2" ghost={stage > 0} tex={stage === 0 ? lab('a^2', a * a) : undefined} />
      <Block x={0} y={0} w={d} h={stage >= 2 ? d : a} kind="a2" gone={stage === 0} tex={stage >= 4 ? lab('(a-b)^2', d * d) : undefined} />
      <Block x={stage >= 1 ? out : d} y={0} w={b} h={a} kind="ab" neg gone={stage === 0} tex={nums ? n2(-a * b) : '-ab'} z={4} />
      <Block x={0} y={stage >= 2 ? out : d} w={a} h={b} kind="ab" neg gone={stage < 2} tex={nums ? n2(-a * b) : '-ab'} z={5} />
      <Block x={d} y={d} w={b} h={b} neg gone={stage !== 2 && stage !== 3} tex={nums ? n2(-b * b) : '-b^2'} z={6} />
      <Block x={stage >= 3 ? d : out} y={stage >= 3 ? d : out} w={b} h={b} kind="b2" gone={stage < 2 || stage >= 4} tex={nums ? n2(b * b) : 'b^2'} z={7} />
    </Stage>
  )
}

/**
 * a² − b² se vuelve (a+b)(a−b): a la figura en L se le corta la franja de abajo,
 * (a−b)×b, se gira un cuarto de vuelta y se pega a la derecha.
 */
export function DiffSquares({ a, b, t, nums = false, frame, max = 54, texs = ['a', 'b'], onPiece }: { onPiece?: () => void; a: number; b: number; t: 0 | 1 | 2; nums?: boolean; frame?: [number, number]; max?: number; texs?: [string, string] }) {
  const d = a - b
  const [A, B] = texs
  const [fw, fh] = frame ?? [a + b + 0.2, a]
  const lab = (s: string, v: number) => (nums ? n2(v) : s)
  const joined = t === 2
  // la pieza mide d de ancho × b de alto; girada ocupa b × d
  const px = t === 0 ? 0 : a + b / 2 - d / 2 + (t === 1 ? 0.35 : 0)
  const py = t === 0 ? d : d / 2 - b / 2
  return (
    <Stage w={fw} h={fh} max={max} shift={[(fw - a - (t ? b : 0)) / 2, (fh - (t ? d : a)) / 2]} label={joined ? `Rectángulo de ${A} más ${B} por ${A} menos ${B}` : `Cuadrado ${A} con una esquina ${B} recortada`}>
      <Edge side="top" at={0} len={a} tone="a" tex={lab(A, a)} />
      <Edge side="top" at={a} len={b} tone="b" tex={lab(B, b)} hidden={!joined} />
      <Edge side="left" at={0} len={a} tone="a" tex={lab(A, a)} hidden={t > 0} />
      <Edge side="left" at={0} len={d} tone="a" tex={lab(`${A}-${B}`, d)} hidden={t === 0} />
      <Block x={d} y={d} w={b} h={b} kind="b2" ghost tex={lab(`-${B}^2`, -b * b)} gone={t > 0} />
      <Block x={0} y={0} w={a} h={d} kind="a2" tex={nums ? n2(a * d) : undefined} />
      <Piece
        x={px} y={py} w={d} h={b} rot={t === 0 ? 0 : 90} kind="a2" z={5} tex={nums ? n2(b * d) : undefined} enabled={!!onPiece && t === 0} aria="Franja de abajo: llévala al lado derecho"
        onTap={() => onPiece?.()} onDrop={(cx) => cx > a - 0.4 && onPiece?.()}
      />
    </Stage>
  )
}
