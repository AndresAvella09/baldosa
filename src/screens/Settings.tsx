import { useState } from 'react'
import { resetProgress, setSetting, useSave } from '@/core/store'
import { Segmented, Sheet, Switch } from '@/ui/controls'

export function Settings({ onClose }: { onClose: () => void }) {
  const s = useSave()
  const [sure, setSure] = useState(false)
  return (
    <Sheet title="Ajustes" onClose={onClose}>
      <div className="settings">
        <div><span className="lbl">Fondo</span>
          <Segmented label="Fondo" value={s.settings.theme} onChange={(v) => setSetting('theme', v)} options={[{ id: 'auto', label: 'Automático' }, { id: 'light', label: 'Cuaderno' }, { id: 'dark', label: 'Pizarra' }]} />
        </div>
        <Switch on={s.settings.sound} onChange={(v) => setSetting('sound', v)}>Sonidos suaves</Switch>
        <Switch on={s.settings.tutor} onChange={(v) => setSetting('tutor', v)}>Mostrar notas para quien acompaña</Switch>
        <p>Tu progreso se guarda solo en este navegador. No hay cuentas ni se envía nada a ningún lado.</p>
        {sure
          ? <div className="row"><button type="button" className="btn ink small" onClick={() => (resetProgress(), setSure(false))}>Sí, borrar todo</button><button type="button" className="btn quiet small" onClick={() => setSure(false)}>Mejor no</button></div>
          : <button type="button" className="btn line small" onClick={() => setSure(true)}>Borrar mi progreso</button>}
      </div>
    </Sheet>
  )
}
