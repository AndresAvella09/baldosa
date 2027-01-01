import type { Figure } from '@/core/exercise'
import { AreaModel } from './AreaModel'
import { Balance } from './Balance'
import { Pairs } from './Pairs'
import { QuadBoard } from './QuadBoard'
import { Train } from './Train'

/** Convierte la figura que pide una pista (datos) en un dibujo. */
export function FigureView({ fig }: { fig: Figure }) {
  switch (fig.type) {
    case 'area':
      return <AreaModel spec={fig.spec} seams={fig.seams} fit="width" max={42} label="Figura de la pista" />
    case 'quad':
      return <QuadBoard p={fig.p} q={fig.q} c={fig.c} extent={fig.extent} labels={fig.labels} fit="width" max={30} />
    case 'balance':
      return <Balance L={fig.L} R={fig.R} val={fig.val} fit="width" max={30} />
    case 'pairs':
      return <Pairs product={fig.product} sum={fig.sum} reveal={fig.reveal} />
    case 'bars':
      return <Train x={fig.x} m={fig.coef} n={fig.units} len={fig.coef * fig.x + fig.units} fit="width" />
  }
}
