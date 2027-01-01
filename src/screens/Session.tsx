import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { findSkill, skills } from '@/areas'
import type { Skill } from '@/areas/types'
import { diagnose, type Feedback } from '@/core/diagnose'
import type { Exercise } from '@/core/exercise'
import { makeRng, randomSeed } from '@/core/rng'
import { getSave, levelOf, recordAnswer, skillState, update, useSave, type Level } from '@/core/store'
import { FigureView } from '@/figures/FigureView'
import { go, href } from '@/router'
import { confetti } from '@/ui/confetti'
import { Sheet } from '@/ui/controls'
import { Icon } from '@/ui/Icon'
import { blank, edit, Keypad, MathField, useTyping, type Typed } from '@/ui/MathInput'
import { Mosaic, MosaicTile } from '@/ui/Mosaic'
import { sfx } from '@/ui/sound'
import { Rich, Tex } from '@/ui/Tex'

const ROUND = 8
interface Item { skill: Skill; level: Level; ex: Exercise; key: string }

/** En mezcla pesan más los temas vistos con menor dominio; los nuevos entran poco a poco. */
function chooseSkill(id: string, prev?: string): Skill {
  const one = findSkill(id)
  if (one) return one
  const s = getSave()
  const known = skills.filter((k) => s.skills[k.id]?.seen || Object.keys(s.lessons).some((l) => l === k.id && s.lessons[l].done))
  const fresh = skills.find((k) => !known.includes(k))
  const pool = known.length >= 3 ? [...known, ...(fresh ? [fresh] : [])] : skills.slice(0, 4)
  const opts = pool.filter((k) => k.id !== prev)
  const w = opts.map((k) => 130 - skillState(s, k.id).score)
  let r = Math.random() * w.reduce((a, b) => a + b, 0)
  return opts.find((_, i) => (r -= w[i]) <= 0) ?? opts[0]
}
function makeItem(id: string, prev?: Item): Item {
  for (let n = 0; ; n++) {
    const skill = chooseSkill(id, prev?.skill.id)
    const s = getSave()
    const level = (s.settings.level || levelOf(skillState(s, skill.id).score)) as Level
    const ex = skill.make(makeRng(randomSeed()), level)
    const key = ex.ask + ex.tex
    if (key !== prev?.key || n > 8) return { skill, level, ex, key }
  }
}

const useWide = () => {
  const q = '(min-width: 1000px)'
  const [w, setW] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q)
    const f = () => setW(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return w
}

/** La pista recién abierta queda a la vista sin que haya que buscarla. */
const intoView = (el: HTMLElement | null) => {
  if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }))
}

const CHEER = ['¡Encaja!', '¡Justo!', '¡Perfecto!', '¡Así es!', '¡Qué bien!']

export function Session({ id }: { id: string }) {
  const [item, setItem] = useState(() => makeItem(id))
  const [results, setResults] = useState<('clean' | 'help')[]>([])
  const [run, setRun] = useState(0)
  const [over, setOver] = useState(false)
  const [turn, setTurn] = useState(0)
  const next = () => {
    if (results.length >= ROUND) {
      update((s) => ({ ...s, rounds: s.rounds + 1 }))
      setOver(true)
      sfx.win()
      confetti()
    } else {
      setItem(makeItem(id, item))
      setTurn(turn + 1)
    }
  }
  const title = findSkill(id)?.title ?? 'Mezcla de temas'
  return (
    <div className="full">
      <header className="bar glass">
        <button type="button" className="icon-btn" aria-label="Salir de la práctica" onClick={() => go('practica')}><Icon name="close" /></button>
        <div className="round" role="img" aria-label={`${results.length} de ${ROUND} resueltos`}>
          {Array.from({ length: ROUND }, (_, i) => <i key={i} className={results[i] ?? ''} />)}
        </div>
        <span className="run" title="Aciertos seguidos">{run > 1 ? <><b key={run}>{run}</b> seguidos</> : <span className="wide">{title}</span>}</span>
      </header>
      {over
        ? <Summary id={id} results={results} onAgain={() => (setResults([]), setOver(false), setTurn(turn + 1), setItem(makeItem(id, item)))} />
        : <Question
            key={turn} item={item} run={run} showTopic={id === 'mezcla'}
            onSolved={(clean) => { setResults((r) => [...r, clean ? 'clean' : 'help']); setRun((n) => (clean ? n + 1 : n)) }}
            onMiss={() => setRun(0)} onNext={next}
          />}
    </div>
  )
}

function Question({ item, run, showTopic, onSolved, onMiss, onNext }: { item: Item; run: number; showTopic: boolean; onSolved: (clean: boolean) => void; onMiss: () => void; onNext: () => void }) {
  const { ex, skill, level } = item
  const wide = useWide()
  const [typed, setTyped] = useState<Typed>(blank)
  const [fb, setFb] = useState<Feedback | null>(null)
  const [misses, setMisses] = useState(0)
  const [tried, setTried] = useState<number[]>([])
  const [hints, setHints] = useState(0)
  const [open, setOpen] = useState(false)
  const [solved, setSolved] = useState<'self' | 'shown' | null>(null)
  const cheer = useRef(CHEER[Math.floor(Math.random() * CHEER.length)])
  const isChoice = ex.answer.type === 'choice'
  const isNum = ex.answer.type === 'number'

  const submit = (raw?: string) => {
    if (solved) return onNext()
    const text = raw ?? typed.text
    if (!text) return
    const r = diagnose(ex, text)
    setFb(r)
    if (r.kind === 'ok') {
      const clean = misses === 0 && hints === 0
      setSolved('self')
      sfx.ok(clean ? run : 0)
      recordAnswer(skill.id, skill.code, level, true, hints + misses, clean ? run + 1 : run)
      onSolved(clean)
    } else if (r.kind === 'no') {
      sfx.no()
      if (misses === 0) recordAnswer(skill.id, skill.code, level, false, hints, run)
      setMisses(misses + 1)
      onMiss()
    } else sfx.tick()
  }
  const reveal = () => {
    setSolved('shown')
    setFb({ kind: 'casi', msg: ex.because })
    setOpen(wide)
    setHints(ex.hints.length)
  }
  const onEdit = useCallback((e: Parameters<typeof edit>[1]) => {
    setFb((f) => (f?.kind === 'ok' ? f : null))
    setTyped((t) => edit(t, e))
  }, [])
  useTyping(!isChoice && !open && !solved, ex.vars, isNum, onEdit, () => submit())
  // Enter también avanza cuando ya está resuelto
  useEffect(() => {
    if (!solved || open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !(e.target as HTMLElement).closest?.('button,a')) onNext()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  const ask = () => {
    sfx.snap()
    if (hints === 0) setHints(1)
    setOpen(true)
  }
  const more = () => (sfx.snap(), setHints(hints + 1))
  // al resolver, la figura más completa de las pistas sirve de explicación
  const proof = useMemo(() => [...ex.hints].reverse().find((h) => h.fig)?.fig, [ex])

  const hintBody = (
    <ol className="hints">
      {ex.hints.slice(0, hints).map((h, i) => (
        <li key={i} ref={i === hints - 1 ? intoView : undefined}><p><Rich>{h.text}</Rich></p>{h.fig && <FigureView fig={h.fig} />}</li>
      ))}
      {hints < ex.hints.length && !solved && <li><button type="button" className="btn line small" onClick={more}>Otra pista ({hints + 1} de {ex.hints.length})</button></li>}
    </ol>
  )
  return (
    <div className="work">
      <div className="work-main">
      <div className="ask">
        <div className="ask-main">
          {showTopic && <small className="topic">{skill.title}</small>}
          <p className="ask-text"><Rich>{ex.ask}</Rich></p>
          <div className="ask-tex"><Tex>{ex.tex}</Tex></div>
          {ex.answer.type === 'choice' ? (
            <div className="quiz">
              {ex.answer.options.map((o, k) => (
                <button key={k} type="button" aria-disabled={!!solved} className={`opt ${tried.includes(k) || (solved === 'shown' && o.ok) ? (o.ok ? 'yes' : 'not') : ''} ${solved && !o.ok ? 'rest' : ''}`} onClick={() => { if (solved) return; setTried((t) => [...t, k]); submit(String(k)) }}>
                  {/[áéíóúñ¿]|^[A-Z][a-z]/.test(o.label) ? o.label : <Tex>{o.label}</Tex>}
                  {(tried.includes(k) || (solved && o.ok)) && <Icon name={o.ok ? 'check' : 'close'} size={20} />}
                </button>
              ))}
            </div>
          ) : solved ? (
            <div className={`answer ${solved}`}><Tex>{ex.solution}</Tex></div>
          ) : (
            <MathField label="Tu respuesta" value={typed} onChange={setTyped} state={fb ? (fb.kind === 'ok' ? 'ok' : fb.kind === 'no' ? 'no' : 'casi') : undefined} />
          )}
          <div className={`feedback ${fb ? fb.kind : ''}`} aria-live="polite" key={misses + (fb?.kind ?? '')}>
            {fb && (
              <>
                <b>{solved === 'self' ? cheer.current : solved === 'shown' ? 'Así sale:' : fb.kind === 'no' ? 'Todavía no.' : fb.kind === 'casi' ? 'Casi listo.' : 'Un momento.'}</b>{' '}
                <span><Rich>{fb.msg}</Rich></span>
              </>
            )}
          </div>
          {solved === 'self' && (
            <div className="won-tile"><span className="skill-tile"><MosaicTile code={skill.code + level} i={getSave().mosaic.length - 1} className="fresh" /></span><small>Nueva baldosa para tu muro</small></div>
          )}
        </div>
      </div>
      <footer className="pad">
        {!isChoice && !solved && <Keypad kind={isNum ? 'number' : 'expr'} vars={ex.vars} onEdit={onEdit} />}
        <div className="pad-row">
          {!solved && <button type="button" className="btn line" onClick={ask}><Icon name="bulb" />Pista</button>}
          {!solved && misses >= 2 && <button type="button" className="btn quiet" onClick={reveal}>Ver solución</button>}
          {solved
            ? <>{!wide && proof && <button type="button" className="btn line" onClick={() => setOpen(true)}>Ver figura</button>}<button type="button" className="btn ink" onClick={onNext}>Siguiente</button></>
            : !isChoice && <button type="button" className="btn ink" disabled={!typed.text} onClick={() => submit()}>Comprobar</button>}
        </div>
      </footer>
      </div>
      {wide && (open || (solved && proof)) && (
        <aside className="hint-side glass">
          <header><h3>{open ? 'Pistas' : 'Así se ve'}</h3>{open && <button type="button" className="icon-btn" aria-label="Cerrar pistas" onClick={() => setOpen(false)}><Icon name="close" /></button>}</header>
          <div className="scroll">{open ? hintBody : proof && <FigureView fig={proof} />}</div>
        </aside>
      )}
      {!wide && open && (
        <Sheet title={solved ? 'Así se ve' : 'Pistas'} onClose={() => setOpen(false)}>
          {solved && proof ? <FigureView fig={proof} /> : hintBody}
        </Sheet>
      )}
    </div>
  )
}

function Summary({ id, results, onAgain }: { id: string; results: string[]; onAgain: () => void }) {
  const s = useSave()
  const clean = results.filter((r) => r === 'clean').length
  return (
    <div className="finish">
      <h1>Ronda completa</h1>
      <p className="finish-lead">{clean === ROUND ? 'Ocho de ocho a la primera. Impecable.' : clean === ROUND - 1 ? 'Siete de ocho a la primera, y el que faltaba también salió pensándolo un poco más.' : clean >= 5 ? `${clean} de ${ROUND} salieron a la primera. Los demás los resolviste pensando un poco más, que también vale.` : `Resolviste los ${ROUND}. Cada pista que usaste es una idea que mañana ya no vas a necesitar.`}</p>
      <Mosaic tiles={s.mosaic} cols={12} rows={4} />
      <div className="row">
        <button type="button" className="btn ink" onClick={onAgain}>Otra ronda</button>
        <a className="btn line" href={id === 'mezcla' ? href('practica') : href('entrena', 'mezcla')}>{id === 'mezcla' ? 'Elegir un tema' : 'Mezclar temas'}</a>
      </div>
    </div>
  )
}
