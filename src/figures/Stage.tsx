import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent as RKE, type PointerEvent as RPE, type ReactNode } from 'react'
import { Tex } from '@/ui/Tex'

/** Píxeles por unidad. Toda figura se describe en unidades y aquí se vuelve pantalla. */
const Unit = createContext(40)
export const useU = () => useContext(Unit)

export interface StageProps {
  w: number
  h: number
  /** Tamaño máximo de una unidad, en px. */
  max?: number
  /** Espacio en px para cotas: arriba, derecha, abajo, izquierda. */
  pad?: [number, number, number, number]
  /** 'box' llena el alto disponible; 'width' calcula el alto a partir del ancho. */
  fit?: 'box' | 'width'
  label: string
  /** Desplaza el dibujo, en unidades, para centrarlo cuando cambia de tamaño. */
  shift?: [number, number]
  children: ReactNode
}

export function Stage({ w, h, shift, max = 64, pad = [34, 12, 12, 44], fit = 'box', label, children }: StageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [u, setU] = useState(0)
  const [pt, pr, pb, pl] = pad
  useLayoutEffect(() => {
    const el = ref.current!
    const measure = () => {
      const bw = el.clientWidth - pl - pr
      const bh = el.clientHeight - pt - pb
      setU(Math.max(4, Math.min(bw / w, fit === 'box' ? bh / h : Infinity, max)))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, h, max, pt, pr, pb, pl, fit])
  return (
    <div ref={ref} className="stage" role="group" aria-label={label} style={fit === 'width' ? { height: h * u + pt + pb } : undefined}>
      {u > 0 && (
        <Unit.Provider value={u}>
          <div className="stage-in" style={{ width: w * u, height: h * u, margin: `${pt}px ${pr}px ${pb}px ${pl}px`, transform: shift && `translate(${shift[0] * u}px, ${shift[1] * u}px)` }}>{children}</div>
        </Unit.Provider>
      )}
    </div>
  )
}

/** a2 = azul (a·a), ab = verde (a·b), b2 = amarillo (b·b). */
export type Kind = 'a2' | 'ab' | 'b2'

export interface BlockProps {
  x: number
  y: number
  w: number
  h: number
  kind?: Kind
  neg?: boolean
  /** Hueco punteado en lugar de pieza. */
  ghost?: boolean
  tex?: string
  /** Divisiones interiores, para ver cuántas piezas hay. */
  nx?: number
  ny?: number
  rot?: number
  z?: number
  faded?: boolean
  gone?: boolean
  glow?: boolean
  className?: string
  style?: CSSProperties
  onClick?: () => void
  aria?: string
  drag?: { dx: number; dy: number } | null
  handlers?: Record<string, (e: RPE<HTMLElement>) => void>
  attrs?: HTMLAttributes<HTMLElement>
}

/** Ancho aproximado de una etiqueta, en caracteres. */
const texLen = (t: string) => (t.startsWith('-') ? 0.6 : 0) + t.replace(/\\(?:AB|[ABN]|cdot|,|;|!|left|right|text)/g, '').replace(/[{}^\\]/g, '').length

export function Block(p: BlockProps) {
  const u = useU()
  const { x, y, w, h, kind = 'a2', neg, ghost, tex, nx = 1, ny = 1, rot = 0, drag } = p
  const pw = Math.max(0, w * u)
  const ph = Math.max(0, h * u)
  const r = Math.min(8, Math.min(pw, ph) * 0.16)
  const fs = tex ? Math.min(25, ph * 0.56, (pw * 0.92) / (texLen(tex) * 0.56)) : 0
  const Tag = p.onClick ? 'button' : 'div'
  const cls = ['block', neg ? 'k-neg' : `k-${kind}`, ghost && 'ghost', p.faded && 'faded', p.gone && 'gone', p.glow && 'glow', drag && 'dragging', p.onClick && 'tap', p.handlers && 'grab', p.className]
  return (
    <Tag
      type={p.onClick ? 'button' : undefined}
      className={cls.filter(Boolean).join(' ')}
      aria-label={p.aria}
      onClick={p.onClick}
      {...p.handlers}
      {...p.attrs}
      style={{
        width: pw,
        height: ph,
        borderRadius: r,
        zIndex: drag ? 30 : p.z,
        transform: `translate(${(x + (drag?.dx ?? 0)) * u}px, ${(y + (drag?.dy ?? 0)) * u}px) rotate(${rot}deg)`,
        ...p.style,
      }}
    >
      {(nx > 1 || ny > 1) && pw / nx > 3 && ph / ny > 3 && (
        <i className="seams" style={{ backgroundSize: `${pw / nx}px ${ph / ny}px`, borderRadius: r }} data-nx={nx > 1 || undefined} data-ny={ny > 1 || undefined} />
      )}
      {tex && fs >= 7.5 && (
        <span className="lbl" style={{ fontSize: fs, transform: rot ? `rotate(${-rot}deg)` : undefined }}><Tex>{tex}</Tex></span>
      )}
    </Tag>
  )
}

export interface EdgeProps {
  side: 'top' | 'left' | 'right' | 'bottom'
  at: number
  len: number
  /** Posición de la línea en el eje perpendicular, en unidades. */
  off?: number
  tex?: string
  tone?: 'a' | 'b' | 'n' | 'ink'
  hidden?: boolean
  level?: 0 | 1
}

/** Cota: la medida de un lado, del color de su factor. */
export function Edge({ side, at, len, off = 0, tex, tone = 'ink', hidden, level = 0 }: EdgeProps) {
  const u = useU()
  const horizontal = side === 'top' || side === 'bottom'
  const px = Math.max(0, len * u)
  const gap = 7 + level * 26
  const pos: CSSProperties = horizontal
    ? { width: px, transform: `translate(${at * u}px, ${off * u}px)`, ...(side === 'top' ? { marginTop: -gap } : { marginTop: gap }) }
    : { height: px, transform: `translate(${off * u}px, ${at * u}px)`, ...(side === 'left' ? { marginLeft: -gap } : { marginLeft: gap }) }
  return (
    <div className={`edge e-${side} t-${tone} ${hidden || px < 1 ? 'off' : ''}`} style={pos}>
      {tex && <span><Tex>{tex}</Tex></span>}
    </div>
  )
}

/** Arrastre con puntero en unidades. Un toque corto cuenta como "tap". */
export function useDrag(onEnd: (dx: number, dy: number, tapped: boolean) => void, onMove?: (dx: number, dy: number) => void) {
  const u = useU()
  const [drag, setDrag] = useState<{ dx: number; dy: number } | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    drag,
    handlers: {
      onPointerDown: (e: RPE<HTMLElement>) => {
        if (e.button) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = { x: e.clientX, y: e.clientY }
        setDrag({ dx: 0, dy: 0 })
      },
      onPointerMove: (e: RPE<HTMLElement>) => {
        if (!start.current) return
        const d = { dx: (e.clientX - start.current.x) / u, dy: (e.clientY - start.current.y) / u }
        setDrag(d)
        onMove?.(d.dx, d.dy)
      },
      onPointerUp: (e: RPE<HTMLElement>) => {
        if (!start.current) return
        const dx = e.clientX - start.current.x
        const dy = e.clientY - start.current.y
        start.current = null
        setDrag(null)
        onEnd(dx / u, dy / u, Math.hypot(dx, dy) < 6)
      },
      onPointerCancel: () => ((start.current = null), setDrag(null)),
    },
  }
}

/** Pieza que se arrastra (o se toca, o se elige con Enter) hasta su sitio. */
export function Piece({ onDrop, onTap, enabled = true, aria, ...b }: BlockProps & {
  onDrop: (cx: number, cy: number) => void; onTap: () => void; enabled?: boolean; aria: string
}) {
  const { drag, handlers } = useDrag((dx, dy, tapped) => (tapped ? onTap() : onDrop(b.x + dx + b.w / 2, b.y + dy + b.h / 2)))
  const u = useU()
  const small = Math.min(b.w, b.h) * u < 30
  const attrs: HTMLAttributes<HTMLElement> | undefined = enabled
    ? { role: 'button', tabIndex: 0, 'aria-label': aria, onKeyDown: (e: RKE) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap()) }
    : undefined
  return <Block {...b} className={small ? 'halo' : ''} attrs={attrs} drag={enabled ? drag : null} handlers={enabled ? handlers : undefined} />
}

/** Organiza figura, lectura en vivo y controles de vidrio. */
export function Scene({ stage, readout, dock, size = 'md' }: { stage: ReactNode; readout?: ReactNode; dock?: ReactNode; size?: 'sm' | 'md' }) {
  return (
    <div className={`scene s-${size}`}>
      <div className="scene-stage">{stage}</div>
      {readout && <div className="readout">{readout}</div>}
      {dock && <div className="dock glass">{dock}</div>}
    </div>
  )
}
