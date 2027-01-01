import { monoTex } from '@/core/poly'

/**
 * 6x² + 9x como dos áreas fijas. Al elegir el alto que comparten, el ancho de cada una es su área entre ese alto:
 * las piezas cambian de forma, nunca de tamaño.
 */
const X = 1.8
const AREAS = [6 * X * X, 9 * X] as const

export interface Piece { x: number; y: number; w: number; h: number; tex: string; whole: boolean }
export interface CommonLayout {
  /** Todavía no se elige nada: las áreas están sueltas. */
  loose: boolean
  height: string
  pieces: [Piece, Piece]
}
/** El caso más ancho (alto x) y el más alto (3x) caben siempre en este marco. */
export const FRAME = { w: 6 * X + 9, h: 3 * X }

export function commonLayout(n: number, letter: boolean): CommonLayout {
  const loose = n === 1 && !letter
  const h = n * (letter ? X : 1)
  const size = AREAS.map((a) => (loose ? { w: Math.sqrt(a), h: Math.sqrt(a) } : { w: a / h, h }))
  const gap = loose ? 1.6 : 0
  const x0 = (FRAME.w - size[0].w - size[1].w - gap) / 2
  const side = (coef: number, vars: string) => (Number.isInteger(coef) ? monoTex(coef, vars) : `${String(coef).replace('.', '{,}')}${vars}`)
  const at = (i: 0 | 1, tex: string, coef: number): Piece => ({
    x: i === 0 ? x0 : x0 + size[0].w + gap, y: (FRAME.h - size[i].h) / 2, w: size[i].w, h: size[i].h, tex, whole: Number.isInteger(coef),
  })
  return {
    loose,
    height: monoTex(n, letter ? 'x' : ''),
    pieces: [at(0, side(6 / n, letter ? 'x' : 'xx'), 6 / n), at(1, side(9 / n, letter ? '' : 'x'), 9 / n)],
  }
}
export const COMMON_X = X
