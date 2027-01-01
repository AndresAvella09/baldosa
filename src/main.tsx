import { createRoot } from 'react-dom/client'
import { App } from './App'
import 'katex/dist/katex.min.css'
import './styles/base.css'
import './styles/glass.css'
import './styles/figures.css'
import './styles/screens.css'

createRoot(document.getElementById('root')!).render(<App />)

// Sin conexión: solo en producción, en la ventana principal y si el navegador lo permite.
if (import.meta.env.PROD && 'serviceWorker' in navigator && self === top && /^https?:$/.test(location.protocol)) {
  addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => {}))
}
