import { labs } from '@/areas'
import type { Lab } from '@/areas/types'
import { go, href } from '@/router'
import { Glyph } from '@/ui/Glyph'
import { Icon } from '@/ui/Icon'
import { Rich } from '@/ui/Tex'

export function Explore() {
  return (
    <>
      <header className="page-head">
        <h1>Explora</h1>
        <p>Cinco mesas de trabajo sin metas ni puntaje. Cambia los números, parte las áreas y mira qué le pasa a la fórmula.</p>
      </header>
      <ul className="labs">
        {labs.map((l) => (
          <li key={l.id}>
            <a href={href('lab', l.id)}>
              <span className="labs-fig"><Glyph name={l.glyph} size={132} /></span>
              <h3>{l.title}</h3>
              <p><Rich>{l.text}</Rich></p>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

export function LabView({ lab }: { lab: Lab }) {
  const k = labs.indexOf(lab)
  const other = labs[(k + 1) % labs.length]
  return (
    <div className="full lab">
      <header className="bar glass">
        <button type="button" className="icon-btn" aria-label="Volver a los laboratorios" onClick={() => go('explora')}><Icon name="back" /></button>
        <h1>{lab.title}</h1>
        <a className="btn quiet small" href={href('lab', other.id)}><span className="wide">{other.title}</span><span className="narrow">Otra mesa</span><Icon name="next" size={18} /></a>
      </header>
      <lab.View />
    </div>
  )
}
