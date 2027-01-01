import { pairsOf } from '@/core/factor'
import { Tex } from '@/ui/Tex'
import { fmt } from '@/ui/controls'

const sg = (n: number) => (n < 0 ? `(${n})` : String(n))

/** Parejas con producto fijo; la barra de cada una muestra su suma. */
export function Pairs({ product, sum, reveal, onPick, picked }: { product: number; sum: number; reveal?: boolean; onPick?: (p: number, q: number) => void; picked?: string }) {
  let rows = pairsOf(product).map(([a, b]) => (a >= b ? [a, b] : [b, a]))
  // con el signo de la suma basta la mitad de la lista cuando el producto es positivo
  if (product > 0) rows = rows.filter(([a]) => (sum >= 0 ? a > 0 : a < 0))
  const Tag = onPick ? 'button' : 'div'
  return (
    <div className="pairs" role="group" aria-label={`Parejas de números con producto ${fmt(product)}`}>
      {rows.map(([a, b]) => {
        const id = `${a},${b}`
        const hit = a + b === sum
        const state = (reveal || picked === id) && hit ? 'hit' : picked === id ? 'miss' : reveal ? 'dim' : ''
        return (
          <Tag key={id} type={onPick ? 'button' : undefined} className={`pair ${state}`} onClick={onPick && (() => onPick(a, b))}>
            <Tex>{`${a}\\cdot ${sg(b)}=${product}`}</Tex>
            <span><small>suma</small> <b>{fmt(a + b)}</b></span>
          </Tag>
        )
      })}
    </div>
  )
}
