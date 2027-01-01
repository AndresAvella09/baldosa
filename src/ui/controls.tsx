import { useEffect, useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'
import { sfx } from './sound'
import { Tex } from './Tex'

interface RangeProps {
  name: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (n: number) => void
  show?: (n: number) => string
}

export function Slider({ name, label, value, min, max, step = 1, onChange, show }: RangeProps) {
  const fill = ((value - min) / (max - min)) * 100
  return (
    <label className="slider">
      <span className="name"><Tex>{name}</Tex></span>
      <input
        type="range" aria-label={label} min={min} max={max} step={step} value={value}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        onChange={(e) => (sfx.tick(), onChange(Number(e.target.value)))}
      />
      <output>{show ? show(value) : fmt(value)}</output>
    </label>
  )
}

export function Stepper({ name, label, value, min, max, onChange, show }: RangeProps) {
  const id = useId()
  const go = (d: number) => (sfx.tick(), onChange(value + d))
  return (
    <span className="stepper" role="group" aria-labelledby={id}>
      <span className="name" aria-hidden="true"><Tex>{name}</Tex></span>
      <span id={id} className="sr">{label}</span>
      <button type="button" aria-label={`${label}: quitar uno`} disabled={value <= min} onClick={() => go(-1)}><Icon name="minus" /></button>
      <output aria-live="polite">{show ? show(value) : fmt(value)}</output>
      <button type="button" aria-label={`${label}: poner uno`} disabled={value >= max} onClick={() => go(1)}><Icon name="plus" /></button>
    </span>
  )
}

export function Switch({ on, onChange, children }: { on: boolean; onChange: (b: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="switch" onClick={() => (sfx.tick(), onChange(!on))}>
      <i /> {children}
    </button>
  )
}

/** Signo menos tipográfico en vez de guion. */
export const fmt = (n: number) => String(n).replace('-', '−').replace('.', ',')

/** Mueve la gota de vidrio bajo el elemento activo. */
export function useDrop(active: string) {
  const ref = useRef<HTMLDivElement>(null)
  const drop = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const box = ref.current
    const d = drop.current
    if (!box || !d) return
    const place = () => {
      const el = box.querySelector<HTMLElement>('[aria-current],[aria-pressed="true"]')
      d.style.opacity = el ? '1' : '0'
      if (!el) return
      d.style.width = `${el.offsetWidth}px`
      d.style.transform = `translateX(${el.offsetLeft}px)`
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(box)
    return () => ro.disconnect()
  }, [active])
  return { ref, drop }
}

export function Segmented<T extends string>({ value, options, onChange, label, className = '' }: {
  value: T; options: { id: T; label: ReactNode; aria?: string }[]; onChange: (v: T) => void; label: string; className?: string
}) {
  const { ref, drop } = useDrop(value)
  return (
    <div ref={ref} className={`seg glass ${className}`} role="group" aria-label={label}>
      <span ref={drop} className="drop" />
      {options.map((o) => (
        <button key={o.id} type="button" aria-label={o.aria} aria-pressed={o.id === value} onClick={() => (sfx.tick(), onChange(o.id))}>{o.label}</button>
      ))}
    </div>
  )
}

export function Sheet({ title, onClose, children, className = '' }: { title: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current()
      if (e.key === 'Tab') {
        const f = ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input')
        if (!f?.length) return
        const [a, z] = [f[0], f[f.length - 1]]
        if (e.shiftKey && (document.activeElement === a || document.activeElement === ref.current)) (e.preventDefault(), z.focus())
        else if (!e.shiftKey && document.activeElement === z) (e.preventDefault(), a.focus())
      }
      e.stopPropagation()
    }
    document.addEventListener('keydown', key, true)
    return () => (document.removeEventListener('keydown', key, true), prev?.focus?.())
  }, [])
  return createPortal(
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={`sheet glass strong ${className}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <header>
          <h3>{title}</h3>
          <button type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}><Icon name="close" /></button>
        </header>
        <div className="scroll">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
