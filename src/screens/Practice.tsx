import { skills } from '@/areas'
import { levelOf, setSetting, skillState, useSave } from '@/core/store'
import { href } from '@/router'
import { Segmented } from '@/ui/controls'
import { Icon } from '@/ui/Icon'
import { MosaicTile } from '@/ui/Mosaic'
import { Tex } from '@/ui/Tex'

export const LEVELS = ['Automático', 'Suave', 'Medio', 'Reto'] as const

export function Practice() {
  const s = useSave()
  return (
    <>
      <header className="page-head">
        <h1>Practica</h1>
        <p>Los ejercicios se inventan en el momento, así que nunca se acaban. Equivocarte no quita baldosas y siempre hay pistas dibujadas.</p>
      </header>
      <div className="mixbar">
        <a className="btn ink" href={href('entrena', 'mezcla')}><Icon name="dice" />Mezclar temas</a>
        <Segmented label="Dificultad" value={String(s.settings.level)} onChange={(v) => setSetting('level', Number(v) as 0 | 1 | 2 | 3)} options={LEVELS.map((l, i) => ({ id: String(i), label: l }))} />
      </div>
      <ul className="skills">
        {skills.map((k, i) => {
          const st = skillState(s, k.id)
          const lv = levelOf(st.score)
          return (
            <li key={k.id}>
              <a href={href('entrena', k.id)}>
                <span className={`skill-tile ${st.ok ? '' : 'empty-tile'}`}>{st.ok ? <MosaicTile code={k.code + lv} i={i} /> : null}</span>
                <span className="skill-text">
                  <h3>{k.title}</h3>
                  <Tex>{k.sample}</Tex>
                </span>
                <span className="meter" role="img" aria-label={`Dominio: ${st.score} de 100`}><i style={{ width: `${st.score}%` }} /></span>
              </a>
            </li>
          )
        })}
      </ul>
    </>
  )
}
