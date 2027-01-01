import { useState } from 'react'
import { areas, lessons } from '@/areas'
import { useSave } from '@/core/store'
import { CutRect } from '@/figures/CutRect'
import { href } from '@/router'
import { Glyph } from '@/ui/Glyph'
import { Icon } from '@/ui/Icon'
import { Mosaic } from '@/ui/Mosaic'
import { Rich, Tex } from '@/ui/Tex'

/** El cuadrado de la portada ya es la primera lección: se corta donde quieras y la fórmula se cumple. */
function LiveSquare() {
  const S = 10
  const [a, setA] = useState(7)
  const b = S - a
  const set = (_: number, v: number) => v > 0 && v < S && setA(v)
  return (
    <div className="live">
      <div className="live-fig"><CutRect W={S} H={S} cx={[a]} cy={[a]} onCx={set} onCy={set} max={58} /></div>
      <p className="live-eq">
        <Tex>{`(\\A{${a}}+\\B{${b}})^2`}</Tex> <Tex>{`{}=\\A{${a * a}}+\\AB{2\\cdot ${a * b}}+\\B{${b * b}}`}</Tex> <Tex>{'{}=100'}</Tex>
      </p>
    </div>
  )
}

export function Home() {
  const s = useSave()
  const done = lessons.filter((l) => s.lessons[l.id]?.done).length
  const next = lessons.find((l) => !s.lessons[l.id]?.done)
  const started = done > 0 || (next && (s.lessons[next.id]?.step ?? 0) > 0)
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Matemáticas que encajan</h1>
          <p>Mueve piezas, mira de dónde salen las fórmulas y quédate con el truco que las une. Empieza por arrastrar los cortes de este cuadrado.</p>
          <div className="row">
            {next
              ? <a className="btn ink" href={href('leccion', next.id)}>{started ? `Seguir: ${next.title}` : 'Empezar la primera lección'}<Icon name="next" size={19} /></a>
              : <a className="btn ink" href={href('entrena', 'mezcla')}>Practicar de todo un poco<Icon name="next" size={19} /></a>}
            <a className="btn line" href={href('explora')}>Jugar en el laboratorio</a>
          </div>
        </div>
        <LiveSquare />
      </section>

      <section className="wall">
        <div>
          <h2>Tu muro</h2>
          <p>{s.mosaic.length === 0 ? 'Cada ejercicio que resuelvas coloca una baldosa aquí. Con las difíciles salen dibujos de otros colores.' : `Ya colocaste ${s.mosaic.length === 1 ? 'una baldosa' : `${s.mosaic.length} baldosas`}. Cada ejercicio resuelto suma otra.`}</p>
          <a className="btn line" href={href('practica')}>{s.mosaic.length ? 'Poner más' : 'Poner la primera'}</a>
        </div>
        <Mosaic tiles={s.mosaic} cols={16} rows={4} />
      </section>

      <section className="areas">
        <h2>Hacia dónde va esto</h2>
        <ul>
          {areas.map((a) => {
            const body = (
              <>
                <Glyph name={a.glyph} size={60} />
                <h3>{a.title}</h3>
                <p><Rich>{a.text}</Rich></p>
                <small>{a.ready ? `${done} de ${lessons.length} lecciones` : 'En preparación'}</small>
              </>
            )
            return <li key={a.id} className={a.ready ? 'ready' : ''}>{a.ready ? <a href={href('aprende')}>{body}</a> : <div>{body}</div>}</li>
          })}
        </ul>
      </section>
    </>
  )
}
