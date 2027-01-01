import type { FC } from 'react'
import type { Exercise } from '@/core/exercise'
import type { Level } from '@/core/store'
import type { Rng } from '@/core/rng'

export interface SceneProps {
  done: boolean
  /** La figura avisa que se logró la meta del paso. */
  onDone: () => void
}
export interface QuizOption { label: string; ok?: boolean; why: string }
export interface Step {
  title: string
  text: string
  /** Qué hay que lograr con la figura. Sin meta, el paso se puede continuar de inmediato. */
  goal?: string
  Scene?: FC<SceneProps>
  quiz?: { ask: string; options: QuizOption[] }
  /** Lo que se revela al lograrlo. */
  after?: string
  /** Pregunta o idea para quien acompaña. */
  tutor?: string
}
export interface Lesson {
  id: string
  title: string
  idea: string
  glyph: string
  steps: Step[]
  /** Atajo mental que se guarda en la caja al terminar. */
  atajo: { tex: string; text: string }
  /** Habilidad que se entrena después. */
  skill: string
}
export interface Chapter { id: string; title: string; text: string; lessons: Lesson[] }

export interface Skill {
  id: string
  /** Una letra: así se guarda su baldosa en el mosaico. */
  code: string
  title: string
  sample: string
  make: (rng: Rng, level: Level) => Exercise
}
export interface Lab { id: string; title: string; text: string; glyph: string; View: FC }

/** Contrato de un área. Añadir trigonometría o cálculo es escribir otro objeto como este. */
export interface Area {
  id: string
  title: string
  text: string
  glyph: string
  ready: boolean
  chapters: Chapter[]
  labs: Lab[]
  skills: Skill[]
}
