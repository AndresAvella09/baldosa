import type { AreaSpec } from '@/figures/AreaModel'
import type { Poly } from './poly'

/** Figuras que puede pedir una pista. Son datos, así que se pueden probar sin interfaz. */
export type Figure =
  | { type: 'area'; spec: AreaSpec; seams?: boolean }
  | { type: 'quad'; p: number; q: number; c?: number; extent: number; labels?: boolean }
  | { type: 'balance'; L: { x: number; u: number }; R: { x: number; u: number }; val: number }
  | { type: 'pairs'; product: number; sum: number; reveal: boolean }
  | { type: 'bars'; x: number; coef: number; units: number }

export interface Hint { text: string; fig?: Figure }

export type Answer =
  | { type: 'number'; value: number }
  | { type: 'expand'; poly: Poly }
  | { type: 'factor'; poly: Poly; factors: Poly[] }
  | { type: 'choice'; options: { label: string; ok?: boolean; why: string }[] }

export interface Exercise {
  /** Instrucción corta. */
  ask: string
  /** Lo que se trabaja, en LaTeX. */
  tex: string
  answer: Answer
  /** Letras disponibles en el teclado. */
  vars: string
  hints: Hint[]
  /** Respuesta correcta en LaTeX. */
  solution: string
  /** Por qué es correcta, en una o dos frases. */
  because: string
  /** Errores típicos con una explicación propia. */
  traps?: { poly: Poly; why: string }[]
}
