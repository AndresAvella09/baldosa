import { Block, Edge, Stage } from './Stage'

/**
 * x² + bx + c con baldosas: el cuadrado x², p franjas a la derecha, q franjas abajo
 * y una esquina de p × q unidades. Si se da c, muestra si las unidades alcanzan o sobran.
 */
export function QuadBoard({ p, q, c, X = 5.3, extent, max = 46, labels = true, fit, v = 'x' }: {
  p: number; q: number; c?: number; X?: number; extent: number; max?: number; labels?: boolean; fit?: 'box' | 'width'; v?: string
}) {
  const ap = Math.abs(p)
  const aq = Math.abs(q)
  const need = ap * aq
  const have = c === undefined ? need : Math.abs(c)
  const spare = Math.max(0, have - need)
  const cornerNeg = p * q < 0
  const wrongSign = c !== undefined && c !== 0 && need > 0 && Math.sign(c) !== Math.sign(p * q)
  const side = X + extent
  const perRow = Math.max(1, Math.floor(side / 1.15))
  const spareRows = c === undefined ? 0 : 1.5
  const cells = []
  for (let i = 0; i < need; i++) {
    const filled = i < have && !wrongSign
    cells.push(
      <Block key={`u${i}`} x={X + (i % ap)} y={X + Math.floor(i / ap)} w={1} h={1} kind="b2" neg={cornerNeg && filled} ghost={!filled} className="unit" style={{ transitionDelay: `${Math.min(i, 24) * 12}ms` }} />,
    )
  }
  const sgn = (n: number) => (n < 0 ? '-' : '+')
  return (
    <Stage w={side} h={side + spareRows} max={max} fit={fit} label={`Rectángulo de lados ${v} ${sgn(p)} ${ap} y ${v} ${sgn(q)} ${aq}`}>
      <Edge side="top" at={0} len={X} tex={v} tone="a" />
      <Edge side="top" at={X} len={ap} tex={labels ? String(p) : '?'} tone={p < 0 ? 'n' : 'b'} />
      <Edge side="left" at={0} len={X} tex={v} tone="a" />
      <Edge side="left" at={X} len={aq} tex={labels ? String(q) : '?'} tone={q < 0 ? 'n' : 'b'} />
      <Block x={0} y={0} w={X} h={X} kind="a2" tex={`${v}^2`} />
      <Block x={X} y={0} w={ap} h={X} nx={ap} kind="ab" neg={p < 0} tex={ap ? `${Math.abs(p) === 1 ? (p < 0 ? '-' : '') : p}${v}` : undefined} />
      <Block x={0} y={X} w={X} h={aq} ny={aq} kind="ab" neg={q < 0} tex={aq ? `${Math.abs(q) === 1 ? (q < 0 ? '-' : '') : q}${v}` : undefined} />
      {cells}
      {Array.from({ length: wrongSign ? have : spare }, (_, i) => (
        <Block key={`s${i}`} x={(i % perRow) * 1.15} y={side + 0.5 + Math.floor(i / perRow) * 1.15} w={1} h={1} kind="b2" neg={(c ?? 0) < 0} className="unit loose" />
      ))}
    </Stage>
  )
}
