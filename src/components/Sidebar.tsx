import { motion } from 'framer-motion'
import { memo } from 'react'
import { Monitor, Moon, Plus, Settings2, Sun } from 'lucide-react'
import type { ThemePref, View } from '../lib/types'
import { useAppState } from '../store/store'
import { useSetTheme } from '../hooks/useTheme'
import { Logo } from './Logo'
import { Pressable, springTap } from './Pressable'
import { Segmented } from './Segmented'
import { TABS } from './TabBar'

export const Sidebar = memo(function Sidebar({ view, onChange, onQuickLog, onSettings }: { view: View; onChange: (v: View) => void; onQuickLog: () => void; onSettings: () => void }) {
  const state = useAppState()
  const setTheme = useSetTheme()
  return (
    <aside
      className="glass glass-blur fixed bottom-4 left-4 top-4 z-40 flex w-[280px] flex-col p-4"
      style={{ ['--r' as string]: '30px' }}
    >
      <div className="flex items-center gap-3 px-1.5 pb-6 pt-1.5">
        <Logo size={36} />
        <div>
          <p className="text-[19px] font-bold leading-none tracking-[-0.03em]">Margen</p>
          <p className="mt-1 text-[12px] text-fg-2">Control de asistencia</p>
        </div>
      </div>

      <Pressable
        onClick={onQuickLog}
        scale={0.97}
        className="mb-5 flex h-12 items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold text-white"
        style={{
          background: 'linear-gradient(180deg, color-mix(in srgb, var(--accent) 65%, white), var(--accent))',
          boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .5), 0 10px 24px -12px var(--accent)',
        }}
      >
        <Plus size={19} strokeWidth={2.6} /> Registrar falta
        <kbd className="ml-1 rounded-md bg-white/20 px-1.5 py-0.5 font-sans text-[11px] font-semibold">N</kbd>
      </Pressable>

      <nav className="flex flex-col gap-1">
        {TABS.map(({ id, label, Icon }) => {
          const active = id === view
          return (
            <button key={id} onClick={() => onChange(id)} aria-current={active ? 'page' : undefined} className="relative flex h-11 items-center gap-3 rounded-xl px-3 text-left">
              {active && (
                <motion.span
                  layoutId="side-thumb"
                  className="glass glass-lens absolute inset-0"
                  style={{ ['--r' as string]: '14px', ['--glass-blur' as string]: '6px' }}
                  transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                />
              )}
              <motion.span className="relative flex items-center gap-3" whileTap={{ scale: 0.95 }} transition={springTap}>
                <Icon size={19} strokeWidth={2} style={{ color: active ? 'var(--accent)' : 'var(--fg-2)' }} />
                <span className={`text-[15px] tracking-tight ${active ? 'font-semibold' : 'font-medium text-fg-2'}`}>{label}</span>
              </motion.span>
            </button>
          )
        })}
      </nav>

      <div className="mt-auto space-y-3">
        <Segmented<ThemePref>
          id="side-theme"
          size="sm"
          className="w-full"
          value={state.theme}
          onChange={(v, e) => setTheme(v, { x: e.clientX, y: e.clientY })}
          options={[
            { value: 'light', label: <Sun size={16} />, aria: 'Tema claro' },
            { value: 'system', label: <Monitor size={16} />, aria: 'Tema del sistema' },
            { value: 'dark', label: <Moon size={16} />, aria: 'Tema oscuro' },
          ]}
        />
        <button onClick={onSettings} className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-[14px] font-medium text-fg-2 transition-colors hover:bg-[var(--fill)] hover:text-fg">
          <Settings2 size={17} /> Ajustes y datos
        </button>
      </div>
    </aside>
  )
})
