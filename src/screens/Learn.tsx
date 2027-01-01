import { areas, lessons } from '@/areas'
import { useSave } from '@/core/store'
import { href } from '@/router'
import { Glyph } from '@/ui/Glyph'
import { Icon } from '@/ui/Icon'
import { Rich, Tex } from '@/ui/Tex'

export function Learn() {
  const s = useSave()
  const next = lessons.find((l) => !s.lessons[l.id]?.done)?.id
  const got = lessons.filter((l) => s.lessons[l.id]?.done)
  return (
    <>
      <header className="page-head">
        <h1>Aprende</h1>
        <p>Trece lecciones cortas. Puedes seguir el orden o saltar a la que necesites: ninguna está bloqueada.</p>
      </header>
      {areas.filter((a) => a.ready).flatMap((a) => a.chapters).map((c) => (
        <section key={c.id} className="chapter">
          <div className="chapter-head">
            <h2>{c.title}</h2>
            <p><Rich>{c.text}</Rich></p>
          </div>
          <ol className="floor">
            {c.lessons.map((l) => {
              const st = s.lessons[l.id]
              const now = l.id === next
              return (
                <li key={l.id}>
                  <a href={href('leccion', l.id)} className={now ? 'now' : ''}>
                    <Glyph name={l.glyph} size={58} />
                    <span className="floor-text">
                      <h3>{l.title}</h3>
                      <span><Rich>{l.idea}</Rich></span>
                    </span>
                    {st?.done ? <span className="tick" title="Completada"><Icon name="check" size={18} /><span className="sr">Completada</span></span> : now ? <span className="here">{st?.step ? 'Sigue aquí' : 'Empieza aquí'}</span> : null}
                  </a>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      <section className="chapter">
        <div className="chapter-head">
          <h2>Tu caja de atajos</h2>
          <p>{got.length ? 'Los trucos que ya descubriste, para repasarlos de un vistazo.' : 'Cada lección te deja un atajo mental. Aparecerán aquí a medida que los descubras.'}</p>
        </div>
        {got.length > 0 && (
          <ul className="atajos">
            {got.map((l) => (
              <li key={l.id}><Tex>{l.atajo.tex}</Tex><p><Rich>{l.atajo.text}</Rich></p></li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
