import katex from 'katex'
import { Fragment, memo, useMemo, type ReactNode } from 'react'

const MACROS = {
  '\\A': '\\htmlClass{ka}{#1}',
  '\\B': '\\htmlClass{kb}{#1}',
  '\\AB': '\\htmlClass{kab}{#1}',
  '\\N': '\\htmlClass{kn}{#1}',
  '\\caja': '\\boxed{\\vphantom{b}\\;\\;}',
}
const cache = new Map<string, string>()

export function renderTex(src: string) {
  let html = cache.get(src)
  if (html === undefined) {
    html = katex.renderToString(src, {
      throwOnError: false,
      strict: false,
      trust: (c: { command: string }) => c.command === '\\htmlClass',
      macros: { ...MACROS },
      output: 'htmlAndMathml',
    })
    if (cache.size > 1500) cache.clear()
    cache.set(src, html)
  }
  return html
}

/** Matemática en línea. Macros de color: \A azul, \B amarillo, \AB verde, \N negativo. */
export const Tex = memo(function Tex({ children, className = '' }: { children: string; className?: string }) {
  return <span className={`tex ${className}`} dangerouslySetInnerHTML={{ __html: renderTex(children) }} />
})

const WORD: Record<string, string> = { A: 'ka', B: 'kb', AB: 'kab', N: 'kn' }

/** Texto con $matemática$, **énfasis** y {AB|palabras con color}. */
export const Rich = memo(function Rich({ children }: { children: string }) {
  const parts = useMemo(() => children.split(/(\$[^$]+\$|\*\*[^*]+\*\*|\{(?:A|B|AB|N)\|[^}]+\})/g), [children])
  return (
    <>
      {parts.map((p, i): ReactNode => {
        if (p.length > 2 && p[0] === '$') return <Tex key={i}>{p.slice(1, -1)}</Tex>
        if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
        const m = /^\{(A|B|AB|N)\|(.+)\}$/.exec(p)
        if (m)
          return (
            <span key={i} className={`chip-word ${WORD[m[1]]}`}>
              {m[2]}
            </span>
          )
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
})
