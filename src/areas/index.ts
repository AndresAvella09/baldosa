import { algebra } from './algebra'
import type { Area } from './types'

const soon = (id: string, title: string, text: string, glyph: string): Area => ({ id, title, text, glyph, ready: false, chapters: [], labs: [], skills: [] })

/** Registro de áreas. Para añadir una, se crea su carpeta y se cambia su entrada aquí. */
export const areas: Area[] = [
  algebra,
  soon('trigonometria', 'Trigonometría', 'El seno y el coseno como sombras de un punto que gira.', 'trig'),
  soon('calculo', 'Cálculo', 'Áreas con baldosas cada vez más finas.', 'calc'),
  soon('ecuaciones-diferenciales', 'Ecuaciones diferenciales', 'Campos de flechas que dibujan el futuro.', 'ode'),
]

export const lessons = areas.flatMap((a) => a.chapters.flatMap((c) => c.lessons))
export const skills = areas.flatMap((a) => a.skills)
export const labs = areas.flatMap((a) => a.labs)
export const findLesson = (id: string) => lessons.find((l) => l.id === id)
export const findSkill = (id: string) => skills.find((s) => s.id === id)
export const findLab = (id: string) => labs.find((l) => l.id === id)
