import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { memo, useState } from 'react'
import { describe, riskMeta, riskOf, availableHours } from '../lib/calc'
import { fmt, pct } from '../lib/format'
import { HUES } from '../lib/hues'
import type { Subject } from '../lib/types'
import { useStore, type ToastTone } from '../store/store'
import { AnimatedNumber } from './AnimatedNumber'
import { AppIcon } from './AppIcon'
import { Pressable } from './Pressable'
import { SegmentBar } from './SegmentBar'
import { StatusPill } from './StatusPill'
import { pointerSheen } from './usePointerSheen'

function caption(avail: number, risk: ReturnType<typeof riskOf>) {
  if (risk === 'lost') return 'Evaluación continua perdida'
  if (avail === 0) return 'No puedes faltar ni una hora más'
  if (avail === 1) return 'hora que aún puedes faltar'
  return 'horas que aún puedes faltar'
}

export function toastFor(s: Subject, next: number): { message: string; detail: string; tone: ToastTone } {
  const delta = next - s.absences
  const risk = riskOf(s.limit, next)
  const avail = availableHours(s.limit, next)
  const sign = delta > 0 ? '+' : '−'
  const message = `${sign}${fmt(Math.abs(delta))} h · ${s.name}`
  if (risk === 'lost') return { message, detail: 'Has alcanzado el límite de faltas', tone: 'danger' }
  if (avail === 0) return { message, detail: 'Sin margen: la próxima falta te deja fuera', tone: 'danger' }
  const detail = `Te ${avail === 1 ? 'queda' : 'quedan'} ${avail} h de margen`
  return { message, detail, tone: delta < 0 ? 'success' : risk === 'safe' ? 'neutral' : 'warning' }
}

interface Props {
  subject: Subject
  onOpen: (id: string, focus?: 'absences') => void
}

export const SubjectCard = memo(function SubjectCard({ subject: s, onOpen }: Props) {
  const { commit } = useStore()
  const { avail, ratio, risk } = describe(s)
  const meta = riskMeta[risk]
  const hue = HUES[s.hue] ?? HUES.blue
  const [burst, setBurst] = useState(0)

  const change = (delta: number) => {
    const next = Math.max(0, s.absences + delta)
    if (next === s.absences) return
    if (delta > 0) setBurst((b) => b + 1)
    commit({ type: 'adjust', id: s.id, delta }, toastFor(s, next))
  }

  const alert = risk !== 'safe'

  return (
    <motion.article
      id={`subject-${s.id}`}
      layout="position"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 32 }}
      whileHover={{ y: -2 }}
      onPointerMove={pointerSheen}
      onClick={() => onOpen(s.id)}
      className="glass glass-interactive cursor-pointer p-4 sm:p-5"
      style={{
        ['--r' as string]: '30px',
        ['--rim-angle' as string]: '160deg',
        ...(alert ? { ['--glass-rim-c' as string]: `color-mix(in srgb, ${meta.color} 60%, transparent)` } : {}),
      }}
    >
      {/* Halo de alerta: ilumina el cristal desde dentro con el color de riesgo */}
      {alert && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
          style={{
            background: `radial-gradient(120% 90% at 100% 100%, ${meta.soft}, transparent 60%)`,
            boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${meta.color} 28%, transparent)`,
            animation: risk === 'danger' ? 'breathe 2.6s ease-in-out infinite' : undefined,
          }}
        />
      )}

      <div className="flex items-center gap-3">
        <AppIcon icon={s.icon} hue={s.hue} size={42} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[17px] font-semibold leading-snug tracking-[-0.02em]">{s.name}</h3>
          <p className="text-[13px] text-fg-2">
            Límite <span className="num">{fmt(s.limit)}</span> h
          </p>
        </div>
        <StatusPill risk={risk} />
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1" style={{ color: risk === 'safe' ? 'var(--fg)' : meta.color }}>
            <AnimatedNumber value={avail} className="text-[52px] font-semibold leading-[0.9] tracking-[-0.04em]" />
            <span className="text-[19px] font-semibold opacity-70">h</span>
          </div>
          <p className="mt-1.5 text-[13px] leading-tight text-fg-2">{caption(avail, risk)}</p>
        </div>

        <div className="well flex shrink-0 items-center gap-0.5 rounded-full p-1" onClick={(e) => e.stopPropagation()}>
          <Pressable
            aria-label={`Quitar una hora de falta en ${s.name}`}
            disabled={s.absences <= 0}
            onClick={() => change(-1)}
            className="glass glass-lens grid size-11 place-items-center text-fg disabled:opacity-35"
            style={{ ['--r' as string]: '9999px', ['--glass-blur' as string]: '4px' }}
            scale={0.86}
          >
            <Minus size={20} strokeWidth={2.4} />
          </Pressable>
          <button
            onClick={() => onOpen(s.id, 'absences')}
            aria-label={`Faltas acumuladas: ${s.absences} horas. Editar manualmente`}
            className="flex min-w-[54px] flex-col items-center px-1.5 leading-none"
          >
            <AnimatedNumber value={s.absences} className="text-[21px] font-semibold tracking-tight" />
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-fg-3">faltas</span>
          </button>
          <Pressable
            aria-label={`Añadir una hora de falta en ${s.name}`}
            onClick={() => change(1)}
            className="relative grid size-11 place-items-center rounded-full text-white"
            style={{
              background: `linear-gradient(180deg, ${hue.light}, ${hue.base})`,
              boxShadow: `inset 0 1px 0 rgb(255 255 255 / .5), inset 0 -3px 6px -3px rgb(0 0 0 / .25), 0 6px 14px -6px ${hue.base}`,
            }}
            scale={0.86}
          >
            <AnimatePresence>
              {burst > 0 && (
                <motion.span
                  key={burst}
                  className="absolute inset-0 rounded-full"
                  style={{ boxShadow: `0 0 0 2px ${hue.base}` }}
                  initial={{ scale: 1, opacity: 0.8 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
                />
              )}
            </AnimatePresence>
            <Plus size={21} strokeWidth={2.5} className="relative" />
          </Pressable>
        </div>
      </div>

      <SegmentBar className="mt-5" limit={s.limit} absences={s.absences} risk={risk} />
      <div className="mt-2.5 flex items-center justify-between text-[12px] text-fg-2">
        <span>
          <span className="num font-semibold text-fg">{fmt(s.absences)}</span> de <span className="num">{fmt(s.limit)}</span> h
        </span>
        <span className="num font-medium">{pct(ratio)} consumido</span>
      </div>
    </motion.article>
  )
})
