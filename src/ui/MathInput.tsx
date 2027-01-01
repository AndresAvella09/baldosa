import { useEffect, useRef } from 'react'
import { Icon } from './Icon'
import { sfx } from './sound'

export interface Typed { text: string; at: number }
export const blank: Typed = { text: '', at: 0 }

type Edit = { ins: string } | { do: 'del' | 'left' | 'right' | 'clear' }
export function edit(s: Typed, e: Edit): Typed {
  if ('ins' in e) return s.text.length >= 40 ? s : { text: s.text.slice(0, s.at) + e.ins + s.text.slice(s.at), at: s.at + e.ins.length }
  if (e.do === 'clear') return blank
  if (e.do === 'left') return { ...s, at: Math.max(0, s.at - 1) }
  if (e.do === 'right') return { ...s, at: Math.min(s.text.length, s.at + 1) }
  return s.at ? { text: s.text.slice(0, s.at - 1) + s.text.slice(s.at), at: s.at - 1 } : s
}

/** Renglón de respuesta con letra matemática y cursor propio; no abre el teclado del celular. */
export function MathField({ value, onChange, state, label }: { value: Typed; onChange: (t: Typed) => void; state?: 'ok' | 'no' | 'casi'; label: string }) {
  const chars = [...value.text]
  return (
    <div className={`field ${state ?? ''}`} role="textbox" aria-label={`${label}: ${value.text || 'vacía'}`} aria-readonly={state === 'ok'} onClick={() => state !== 'ok' && onChange({ ...value, at: value.text.length })}>
      {chars.map((c, i) => (
        <span key={i} className={/[a-z]/.test(c) ? 'v' : /[+−]/.test(c) ? 'op' : ''} onClick={(e) => { if (state === 'ok') return; e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); onChange({ ...value, at: e.clientX > r.left + r.width / 2 ? i + 1 : i }) }}>
          {i === value.at && state !== 'ok' && <i className="caret" />}{c}
        </span>
      ))}
      {value.at === chars.length && state !== 'ok' && <span><i className="caret" />&#8203;</span>}
    </div>
  )
}

const DEL = { do: 'del' } as const
export function Keypad({ kind, vars, onEdit, disabled }: { kind: 'number' | 'expr'; vars: string; onEdit: (e: Edit) => void; disabled?: boolean }) {
  const letters = [...vars]
  const K = ({ k, cls = '', children, e, label }: { k?: string; cls?: string; children?: React.ReactNode; e?: Edit; label?: string }) => (
    <button type="button" className={`key ${cls}`} disabled={disabled} aria-label={label} onClick={() => (sfx.tick(), onEdit(e ?? { ins: k! }))}>{children ?? k}</button>
  )
  const del = <K e={DEL} label="Borrar"><Icon name="del" /></K>
  if (kind === 'number')
    return (
      <div className="keypad glass nums">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <K key={n} k={String(n)} />)}
        <K k="−" label="Menos" cls="w2 op" /><K e={DEL} cls="w3" label="Borrar"><Icon name="del" /></K>
      </div>
    )
  return (
    <div className="keypad glass">
      {letters.map((v) => <K key={v} k={v} cls={`v ${letters.length === 1 ? 'w2' : ''}`} />)}
      <K k="(" /><K k=")" /><K k="²" label="Al cuadrado"><span>▫²</span></K>
      <K k="7" /><K k="8" /><K k="9" /><K k="+" cls="op" label="Más" />{del}
      <K k="4" /><K k="5" /><K k="6" /><K k="−" cls="op" label="Menos" /><K e={{ do: 'left' }} label="Mover a la izquierda"><Icon name="left" /></K>
      <K k="1" /><K k="2" /><K k="3" /><K k="0" /><K e={{ do: 'right' }} label="Mover a la derecha"><Icon name="right" /></K>
    </div>
  )
}

/** Teclado físico para quien practica en computador. */
export function useTyping(on: boolean, vars: string, number: boolean, onEdit: (e: Edit) => void, onEnter: () => void) {
  const ref = useRef({ onEdit, onEnter })
  ref.current = { onEdit, onEnter }
  useEffect(() => {
    if (!on) return
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const { onEdit, onEnter } = ref.current
      const focusOnButton = (e.target as HTMLElement).closest?.('button,a,[role=slider]')
      if (e.key === 'Enter') { if (!focusOnButton) (e.preventDefault(), onEnter()); return }
      const go = (x: Edit) => (e.preventDefault(), onEdit(x))
      if (e.key === 'Backspace') return go(DEL)
      if (e.key === 'ArrowLeft') return go({ do: 'left' })
      if (e.key === 'ArrowRight') return go({ do: 'right' })
      if (/^\d$/.test(e.key)) return go({ ins: e.key })
      if (e.key === '-') return go({ ins: '−' })
      if (number) return
      if (e.key === '+' || e.key === '(' || e.key === ')') return go({ ins: e.key })
      if (e.key === '^' || e.key === 'Dead' || e.key === '²') return go({ ins: '²' })
      if (vars.includes(e.key.toLowerCase()) && e.key.length === 1) return go({ ins: e.key.toLowerCase() })
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [on, vars, number])
}
