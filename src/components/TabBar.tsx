import { motion } from 'framer-motion'
import { Calculator, History, LayoutGrid, Plus, type LucideIcon } from 'lucide-react'
import { memo } from 'react'
import type { View } from '../lib/types'
import { Pressable, springTap } from './Pressable'

export const TABS: Array<{ id: View; label: string; Icon: LucideIcon }> = [
  { id: 'subjects', label: 'Asignaturas', Icon: LayoutGrid },
  { id: 'history', label: 'Historial', Icon: History },
  { id: 'calculator', label: 'Calculadora', Icon: Calculator },
]

/** Barra de pestañas flotante de cristal, con botón de acción separado (iOS 26). */
export const TabBar = memo(function TabBar({ view, onChange, onQuickLog }: { view: View; onChange: (v: View) => void; onQuickLog: () => void }) {
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-2.5 px-4 pb-[max(14px,calc(env(safe-area-inset-bottom)-6px))]">
      <div className="glass glass-blur glass-lens pointer-events-auto flex flex-1 p-1" style={{ ['--r' as string]: '9999px', maxWidth: 330 }}>
        {TABS.map(({ id, label, Icon }) => {
          const active = id === view
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className="relative flex h-[54px] flex-1 flex-col items-center justify-center gap-0.5"
            >
              {active && (
                <motion.span
                  layoutId="tab-thumb"
                  className="absolute inset-0 rounded-full bg-[var(--fill-2)]"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                />
              )}
              <motion.span
                className="relative flex flex-col items-center gap-0.5"
                whileTap={{ scale: 0.86 }}
                transition={springTap}
                style={{ color: active ? 'var(--accent)' : 'var(--fg)' }}
              >
                <Icon size={23} strokeWidth={active ? 2.3 : 1.9} />
                <span className="text-[10px] font-semibold tracking-tight">{label}</span>
              </motion.span>
            </button>
          )
        })}
      </div>
      <Pressable
        onClick={onQuickLog}
        aria-label="Registrar falta"
        scale={0.88}
        className="glass pointer-events-auto grid size-[62px] shrink-0 place-items-center text-white"
        style={{
          ['--r' as string]: '9999px',
          background: 'linear-gradient(180deg, color-mix(in srgb, var(--accent) 62%, white), var(--accent))',
          boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .55), inset 0 -6px 12px -6px rgb(0 0 0 / .3), 0 12px 28px -10px var(--accent)',
        }}
      >
        <Plus size={28} strokeWidth={2.4} />
      </Pressable>
    </nav>
  )
})
