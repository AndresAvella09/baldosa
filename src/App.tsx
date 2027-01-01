import { useEffect, useState } from 'react'
import { findLab, findLesson, findSkill } from '@/areas'
import { useSave } from '@/core/store'
import { href, parseRoute, useHash, type Route } from './router'
import { Explore, LabView } from './screens/Explore'
import { Home } from './screens/Home'
import { Learn } from './screens/Learn'
import { LessonView } from './screens/LessonView'
import { Practice } from './screens/Practice'
import { Session } from './screens/Session'
import { Settings } from './screens/Settings'
import { useDrop } from './ui/controls'
import { Logo } from './ui/Glyph'
import { Icon } from './ui/Icon'

const TABS = [
  { at: 'inicio', label: 'Inicio', icon: 'home' },
  { at: 'aprende', label: 'Aprende', icon: 'learn' },
  { at: 'explora', label: 'Explora', icon: 'explore' },
  { at: 'practica', label: 'Practica', icon: 'practice' },
] as const

/** El tema «pizarra» se marca en la raíz; en automático sigue al sistema (o a la página que aloja la app). */
function useTheme(pref: 'auto' | 'light' | 'dark') {
  useEffect(() => {
    const root = document.documentElement
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const host = root.dataset.theme
      const dark = pref === 'dark' || (pref === 'auto' && (host ? host === 'dark' : mq.matches))
      root.toggleAttribute('data-pizarra', dark)
      root.style.colorScheme = dark ? 'dark' : 'light'
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#17211f' : '#fbfaf6')
    }
    apply()
    mq.addEventListener('change', apply)
    const mo = new MutationObserver(apply)
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => (mq.removeEventListener('change', apply), mo.disconnect())
  }, [pref])
}

export function App() {
  const hash = useHash()
  const route = parseRoute(hash)
  const save = useSave()
  const [settings, setSettings] = useState(false)
  useTheme(save.settings.theme)
  useEffect(() => {
    // con llaves: en navegadores nuevos scrollTo devuelve una promesa y React la tomaría por limpieza
    scrollTo(0, 0)
  }, [hash])

  const full = view(route)
  if (full) return full
  const at = 'id' in route ? 'inicio' : route.at
  return (
    <>
      <header className="top">
        <a className="brand" href={href('inicio')}><Logo /><span>Baldosa</span></a>
        <Tabs at={at} />
        <button type="button" className="icon-btn glass" aria-label="Ajustes" onClick={() => setSettings(true)}><Icon name="gear" /></button>
      </header>
      <main className="page">{at === 'aprende' ? <Learn /> : at === 'explora' ? <Explore /> : at === 'practica' ? <Practice /> : <Home />}</main>
      {settings && <Settings onClose={() => setSettings(false)} />}
    </>
  )
}

/** Lecciones, laboratorios y entrenamientos ocupan toda la pantalla. */
function view(r: Route) {
  if (!('id' in r)) return null
  if (r.at === 'leccion') {
    const l = findLesson(r.id)
    return l && <LessonView key={l.id} lesson={l} />
  }
  if (r.at === 'lab') {
    const l = findLab(r.id)
    return l && <LabView key={l.id} lab={l} />
  }
  if (r.id === 'mezcla' || findSkill(r.id)) return <Session key={r.id} id={r.id} />
  return null
}

function Tabs({ at }: { at: string }) {
  const { ref, drop } = useDrop(at)
  return (
    <nav className="tabs glass seg" ref={ref} aria-label="Secciones">
      <span ref={drop} className="drop" />
      {TABS.map((t) => (
        <a key={t.at} href={href(t.at)} aria-current={t.at === at ? 'page' : undefined}><Icon name={t.icon} size={21} /><span>{t.label}</span></a>
      ))}
    </nav>
  )
}
