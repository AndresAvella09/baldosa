import { useSyncExternalStore } from 'react'

/** Rutas en el fragmento de la URL: funcionan en cualquier servidor estático y sin conexión. */
export type Route =
  | { at: 'inicio' | 'aprende' | 'explora' | 'practica' }
  | { at: 'leccion' | 'lab' | 'entrena'; id: string }

export function parseRoute(hash: string): Route {
  const h = hash.replace(/^#/, '')
  const m = /^(leccion|lab|entrena)-([a-z-]+)$/.exec(h)
  if (m) return { at: m[1] as 'leccion', id: m[2] }
  return h === 'aprende' || h === 'explora' || h === 'practica' ? { at: h } : { at: 'inicio' }
}
export const href = (at: Route['at'], id?: string) => `#${id ? `${at}-${id}` : at}`
export const go = (at: Route['at'], id?: string) => {
  location.hash = href(at, id)
}
export const useHash = () =>
  useSyncExternalStore(
    (f) => (addEventListener('hashchange', f), () => removeEventListener('hashchange', f)),
    () => location.hash,
  )
