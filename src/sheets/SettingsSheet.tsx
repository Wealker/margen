import { ChevronRight, Download, Eraser, Monitor, Moon, Sun, Trash2, Upload, type LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { Logo } from '../components/Logo'
import { Section, Sheet } from '../components/Sheet'
import { Segmented } from '../components/Segmented'
import { useSetTheme } from '../hooks/useTheme'
import { todayISO } from '../lib/format'
import type { ThemePref } from '../lib/types'
import { sanitize, useStore } from '../store/store'

function Row({ icon: Icon, label, detail, onClick, tone, color, disabled }: { icon: LucideIcon; label: string; detail?: string; onClick: () => void; tone?: 'danger'; color: string; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors active:bg-[var(--fill)] disabled:pointer-events-none disabled:opacity-40">
      <span className="grid size-8 place-items-center rounded-[9px] text-white" style={{ background: color }}>
        <Icon size={17} strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-medium tracking-tight" style={tone === 'danger' ? { color: 'var(--risk-danger)' } : undefined}>{label}</span>
        {detail && <span className="block text-[13px] text-fg-2">{detail}</span>}
      </span>
      <ChevronRight size={18} className="text-fg-3" />
    </button>
  )
}

export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, commit, notify } = useStore()
  const setTheme = useSetTheme()
  const file = useRef<HTMLInputElement>(null)
  const [armed, setArmed] = useState<'removeAll' | 'clear' | null>(null)

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `margen-${todayISO()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    notify({ message: 'Copia exportada', detail: a.download, tone: 'success' })
  }

  const importData = async (f: File) => {
    try {
      const s = sanitize(JSON.parse(await f.text()))
      if (!s) throw new Error()
      commit({ type: 'replace', state: { ...s, theme: state.theme } }, { message: 'Copia restaurada', detail: `${s.subjects.length} asignaturas`, tone: 'success' })
      onClose()
    } catch {
      notify({ message: 'No se pudo importar', detail: 'El archivo no es una copia válida de Margen', tone: 'danger' })
    }
  }

  return (
    <Sheet open={open} onClose={() => { setArmed(null); onClose() }} title="Ajustes">
      <Section title="Apariencia">
        <Segmented<ThemePref>
          id="settings-theme"
          className="w-full"
          value={state.theme}
          onChange={(v, e) => setTheme(v, { x: e.clientX, y: e.clientY })}
          options={[
            { value: 'light', label: <><Sun size={15} /> Claro</> },
            { value: 'system', label: <><Monitor size={15} /> Auto</> },
            { value: 'dark', label: <><Moon size={15} /> Oscuro</> },
          ]}
        />
      </Section>

      <Section title="Datos">
        <div className="box divide-y divide-[var(--hairline)] overflow-hidden">
          <Row icon={Download} color="#0a84ff" label="Exportar copia" detail="Descarga tus datos en un archivo JSON" onClick={exportData} />
          <Row icon={Upload} color="#30b0c7" label="Importar copia" detail="Restaura desde un archivo exportado" onClick={() => file.current?.click()} />
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
      </Section>

      <Section title="Borrar">
        <div className="box divide-y divide-[var(--hairline)] overflow-hidden">
          <Row
            icon={Eraser}
            color="#ff9f0a"
            tone="danger"
            disabled={state.history.length === 0}
            label={armed === 'clear' ? 'Toca de nuevo para confirmar' : 'Vaciar historial'}
            detail={`${state.history.length} registros · las faltas se conservan`}
            onClick={() => {
              if (armed !== 'clear') return setArmed('clear')
              setArmed(null)
              commit({ type: 'clearHistory' }, { message: 'Historial vaciado' })
            }}
          />
          <Row
            icon={Trash2}
            color="#ff453a"
            tone="danger"
            disabled={state.subjects.length === 0}
            label={armed === 'removeAll' ? 'Toca de nuevo para confirmar' : 'Eliminar todas las asignaturas'}
            detail={
              state.subjects.length === 0
                ? 'No hay asignaturas'
                : `${state.subjects.length} ${state.subjects.length === 1 ? 'asignatura' : 'asignaturas'} con sus faltas e historial`
            }
            onClick={() => {
              if (armed !== 'removeAll') return setArmed('removeAll')
              setArmed(null)
              const n = state.subjects.length
              commit({ type: 'removeAll' }, { message: 'Asignaturas eliminadas', detail: `${n} ${n === 1 ? 'asignatura' : 'asignaturas'}`, tone: 'danger' })
              onClose()
            }}
          />
        </div>
      </Section>

      <div className="mt-8 flex flex-col items-center gap-2 pb-2 text-center">
        <Logo size={44} />
        <p className="text-[15px] font-semibold tracking-tight">Margen</p>
        <p className="max-w-[300px] text-[13px] leading-snug text-fg-2">
          Tus datos se guardan solo en este dispositivo y la app funciona sin conexión.
        </p>
      </div>
    </Sheet>
  )
}
