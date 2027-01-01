import { useCallback, useEffect, useRef, useState } from 'react'
import { lessons } from '@/areas'
import type { Lesson, Step } from '@/areas/types'
import { getSave, saveStep, setSetting, useSave } from '@/core/store'
import { go, href } from '@/router'
import { confetti } from '@/ui/confetti'
import { Glyph } from '@/ui/Glyph'
import { Icon } from '@/ui/Icon'
import { sfx } from '@/ui/sound'
import { Rich, Tex } from '@/ui/Tex'

export function LessonView({ lesson }: { lesson: Lesson }) {
  const [i, setI] = useState(() => Math.min(getSave().lessons[lesson.id]?.step ?? 0, lesson.steps.length - 1))
  const [top, setTop] = useState(i)
  const [end, setEnd] = useState(false)
  const { tutor } = useSave().settings
  const main = useRef<HTMLDivElement>(null)
  const jump = (n: number) => {
    setI(n)
    setTop((t) => Math.max(t, n))
    main.current?.scrollTo(0, 0)
  }
  const next = () => {
    if (i + 1 < lesson.steps.length) {
      saveStep(lesson.id, i + 1, false)
      jump(i + 1)
    } else {
      saveStep(lesson.id, 0, true)
      setEnd(true)
      sfx.win()
      confetti()
    }
  }
  const step = lesson.steps[i]
  return (
    <div className="full">
      <header className="bar glass">
        <button type="button" className="icon-btn" aria-label="Salir de la lección" onClick={() => go('aprende')}><Icon name="close" /></button>
        <ol className="steps" aria-label={`Paso ${i + 1} de ${lesson.steps.length}`}>
          {lesson.steps.map((s, k) => (
            <li key={k}><button type="button" aria-label={`Paso ${k + 1}: ${s.title}`} aria-current={!end && k === i ? 'step' : undefined} disabled={k > top && !end} className={end || k < i ? 'past' : k === i ? 'cur' : ''} onClick={() => (setEnd(false), jump(k))} /></li>
          ))}
        </ol>
        <button type="button" className={`icon-btn ${tutor ? 'on' : ''}`} aria-pressed={tutor} aria-label="Notas para quien acompaña" title="Notas para quien acompaña" onClick={() => setSetting('tutor', !tutor)}><Icon name="tutor" /></button>
      </header>
      {end ? <Finish lesson={lesson} /> : <StepView key={i} step={step} last={i + 1 === lesson.steps.length} tutor={tutor} onNext={next} mainRef={main} />}
    </div>
  )
}

function StepView({ step, last, tutor, onNext, mainRef }: { step: Step; last: boolean; tutor: boolean; onNext: () => void; mainRef: React.RefObject<HTMLDivElement | null> }) {
  const needs = !!(step.goal || step.quiz)
  const [done, setDone] = useState(!needs)
  const [picked, setPicked] = useState<number[]>([])
  const fired = useRef(false)
  const onDone = useCallback(() => {
    if (fired.current) return
    fired.current = true
    setDone(true)
    sfx.ok(1)
  }, [])
  const { Scene, quiz } = step
  const lastPick = picked.at(-1)
  const opt = quiz && lastPick !== undefined ? quiz.options[lastPick] : undefined
  const choose = (k: number) => {
    if (done) return
    setPicked((p) => [...p.filter((x) => x !== k), k])
    quiz!.options[k].ok ? onDone() : sfx.no()
  }
  const note = quiz ? (opt?.why ?? 'Elige una respuesta. Si fallas, te cuento por qué.') : done ? step.after : step.goal
  return (
    <>
      <div className={`lesson ${Scene ? '' : 'solo'}`} ref={mainRef}>
        <div className="lesson-text">
          <h2>{step.title}</h2>
          <p><Rich>{step.text}</Rich></p>
          {quiz && (
            <div className="quiz">
              <p className="quiz-ask"><Rich>{quiz.ask}</Rich></p>
              {quiz.options.map((o, k) => (
                <button key={k} type="button" className={`opt ${picked.includes(k) ? (o.ok ? 'yes' : 'not') : ''} ${done && !o.ok ? 'rest' : ''}`} aria-disabled={done} onClick={() => choose(k)}>
                  <Tex>{o.label}</Tex>{picked.includes(k) && <Icon name={o.ok ? 'check' : 'close'} size={20} />}
                </button>
              ))}
            </div>
          )}
          {tutor && step.tutor && <aside className="tutor"><Icon name="tutor" size={20} /><p><b>Para quien acompaña.</b> <Rich>{step.tutor}</Rich></p></aside>}
        </div>
        {Scene && <div className="lesson-fig"><Scene done={done} onDone={onDone} /></div>}
      </div>
      <footer className={`act glass strong ${done && needs ? 'won' : opt ? 'miss' : ''}`}>
        <p aria-live="polite">{note && <>{done && needs ? <span className="medal"><Icon name="check" size={18} /></span> : step.goal && !done && !opt ? <Icon name="hand" size={26} /> : null}<span><Rich>{note}</Rich></span></>}</p>
        <div className="row">
          {!done && <button type="button" className="btn quiet" onClick={onNext}>Saltar</button>}
          <button type="button" className="btn ink" disabled={!done} onClick={onNext}>{last ? 'Terminar' : 'Continuar'}</button>
        </div>
      </footer>
    </>
  )
}

function Finish({ lesson }: { lesson: Lesson }) {
  const following = lessons[lessons.indexOf(lesson) + 1]
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return (
    <div className="finish">
      <Glyph name={lesson.glyph} size={108} />
      <h1 tabIndex={-1} ref={ref}>¡Lección completa!</h1>
      <div className="atajo">
        <small>Tu nuevo atajo</small>
        <Tex>{lesson.atajo.tex}</Tex>
        <p><Rich>{lesson.atajo.text}</Rich></p>
      </div>
      <div className="row">
        <a className="btn ink" href={href('entrena', lesson.skill)}>Practicar esto</a>
        {following ? <a className="btn line" href={href('leccion', following.id)}>Siguiente: {following.title}</a> : <a className="btn line" href={href('entrena', 'mezcla')}>Mezclarlo todo</a>}
      </div>
    </div>
  )
}
