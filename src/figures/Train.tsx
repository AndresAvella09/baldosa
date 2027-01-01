import { Block, Stage, useU } from './Stage'

/** Tren de baldosas: m tiras de largo x y n unidades, sobre una regla. */
export function Train({ x, m, n, len, target, fit, tex = 'x' }: { x: number; m: number; n: number; len: number; target?: number; fit?: 'box' | 'width'; tex?: string }) {
  return (
    <Stage w={len} h={2.7} max={62} fit={fit} pad={[22, 14, 26, 14]} label={`${m} tiras de largo ${x} y ${n} unidades: ${m * x + n} en total`}>
      {Array.from({ length: m }, (_, i) => <Block key={`x${i}`} x={i * x} y={0.35} w={x} h={1} kind="ab" tex={tex} />)}
      {Array.from({ length: n }, (_, i) => <Block key={`u${i}`} x={m * x + i} y={0.35} w={1} h={1} kind="b2" tex="1" />)}
      <Ruler len={len} at={m * x + n} target={target} />
    </Stage>
  )
}

function Ruler({ len, at, target }: { len: number; at: number; target?: number }) {
  const u = useU()
  const every = u < 17 ? 5 : 1
  return (
    <div className="ruler" style={{ top: 1.75 * u, width: len * u }}>
      {Array.from({ length: len + 1 }, (_, i) => (
        <i key={i} className={i % 5 === 0 ? 'big' : ''} style={{ left: i * u }}>{i % every === 0 && <span className={i === at ? 'on' : ''}>{i}</span>}</i>
      ))}
      {target !== undefined && <b className={`flag ${at === target ? 'hit' : ''}`} style={{ left: target * u, top: -1.75 * u, height: 1.75 * u }} />}
    </div>
  )
}
