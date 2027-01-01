import type { Area } from '../types'
import { labs } from './labs'
import { chapters } from './lessons'
import { skills } from './skills'

export const algebra: Area = {
  id: 'algebra',
  title: 'Álgebra y factorización',
  text: 'De la primera $x$ al trinomio general, siempre con rectángulos.',
  glyph: 'square',
  ready: true,
  chapters,
  labs,
  skills,
}
