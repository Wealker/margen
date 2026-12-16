import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { describe, riskMeta, riskRank, type Risk } from '../lib/calc'
import { fmt } from '../lib/format'
import type { Subject } from '../lib/types'
import { AnimatedNumber } from './AnimatedNumber'
import { AppIcon } from './AppIcon'
import { Ring } from './Ring'
import { pointerSheen } from './usePointerSheen'

export function summarize(subjects: Subject[]) {
  const rows = subjects.map((s) => ({ s, ...describe(s) }))
  const totalAbs = subjects.reduce((a, s) => a + s.absences, 0)
  const totalLimit = subjects.reduce((a, s) => a + s.limit, 0)
  const totalAvail = rows.reduce((a, r) => a + r.avail, 0)
  const count = (r: Risk) => rows.filter((x) => x.risk === r).length
  const worst = rows.reduce<Risk>((w, r) => (riskRank[r.risk] > riskRank[w] ? r.risk : w), 'safe')
  const tightest = rows.filter((r) => r.risk !== 'lost').sort((a, b) => a.avail - b.avail || b.ratio - a.ratio)[0]
  const overall = totalLimit > 0 ? Math.min(1, totalAbs / totalLimit) : 0
  return { rows, totalAbs, totalLimit, totalAvail, worst, tightest, overall, lost: count('lost'), danger: count('danger'), warning: count('warning') }
}

function headline(sum: ReturnType<typeof summarize>, n: number): { text: string; risk: Risk } {
  if (n === 0) return { text: 'Añade tu primera asignatura', risk: 'safe' }
  const plural = (k: number, one: string, many: string) => (k === 1 ? one : many)
  if (sum.lost) return { text: `${sum.lost} ${plural(sum.lost, 'asignatura sin', 'asignaturas sin')} evaluación continua`, risk: 'lost' }
  if (sum.danger) {
    const names = sum.rows.filter((r) => r.risk === 'danger').map((r) => r.s.name)
    return { text: names.length === 1 ? `${names[0]} está al límite` : `${names.length} asignaturas al límite`, risk: 'danger' }
  }
  if (sum.warning) return { text: `${sum.warning} ${plural(sum.warning, 'asignatura requiere', 'asignaturas requieren')} atención`, risk: 'warning' }
  return { text: 'Todo bajo control', risk: 'safe' }
}

function focusCard(id: string) {
  const el = document.getElementById(`subject-${id}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  el.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.025)' }, { transform: 'scale(1)' }],
    { duration: 650, delay: 350, easing: 'cubic-bezier(.3,1.4,.5,1)' },
  )
}

export function SummaryPanel({ subjects }: { subjects: Subject[] }) {
  const sum = useMemo(() => summarize(subjects), [subjects])
  const head = headline(sum, subjects.length)
  const headColor = riskMeta[head.risk].color
  const ringRisk: Risk = sum.overall >= 0.85 ? 'danger' : sum.overall >= 0.5 ? 'warning' : 'safe'
  const bars = [...sum.rows].sort((a, b) => b.ratio - a.ratio || a.s.name.localeCompare(b.s.name, 'es'))

  return (
    <section
      onPointerMove={pointerSheen}
      className="glass glass-interactive p-5 lg:flex lg:items-stretch lg:gap-8 lg:p-7"
      style={{ ['--r' as string]: '34px' }}
      aria-label="Resumen general"
    >
      <div className="lg:w-[380px] lg:shrink-0">
        <div className="flex items-center gap-2 text-[15px] font-semibold tracking-tight" style={{ color: headColor }}>
          <span className="relative flex size-2">
            <span className="absolute inset-0 rounded-full" style={{ background: headColor, animation: 'breathe 2s ease-in-out infinite', boxShadow: `0 0 10px ${headColor}` }} />
            <span className="relative size-2 rounded-full" style={{ background: headColor }} />
          </span>
          <motion.span key={head.text} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="truncate">
            {head.text}
          </motion.span>
        </div>

        <div className="mt-4 flex items-center gap-5">
          <Ring value={sum.overall} size={112} stroke={11} color={riskMeta[ringRisk].color}>
            <div>
              <div className="flex items-baseline justify-center">
                <AnimatedNumber value={Math.round(sum.overall * 100)} className="text-[30px] font-semibold leading-none tracking-[-0.04em]" />
                <span className="text-[15px] font-semibold text-fg-2">%</span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-fg-2">consumido</p>
            </div>
          </Ring>
          <dl className="grid min-w-0 flex-1 gap-2.5">
            <Stat label="Margen disponible" value={sum.totalAvail} unit="h" strong />
            <Stat label="Faltas acumuladas" value={sum.totalAbs} unit="h" />
            <div className="min-w-0">
              <dt className="text-[12px] font-medium text-fg-2">Menor margen</dt>
              <dd className="truncate text-[15px] font-semibold tracking-tight">
                {sum.tightest ? (
                  <>
                    {sum.tightest.s.name} <span className="num text-fg-2">· {fmt(sum.tightest.avail)}&nbsp;h</span>
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {bars.length > 0 && (
        <div className="mt-6 border-t border-hairline pt-5 lg:mt-0 lg:flex lg:flex-1 lg:flex-col lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-fg-2">Consumo por asignatura</h3>
            <span className="text-[12px] text-fg-3">Toca para ir</span>
          </div>
          <div className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-1">
            {bars.map(({ s, ratio, risk }, i) => (
              <button
                key={s.id}
                onClick={() => focusCard(s.id)}
                title={`${s.name}: ${Math.round(ratio * 100)} %`}
                aria-label={`${s.name}, ${Math.round(ratio * 100)} % consumido`}
                className="group flex min-w-[38px] flex-1 flex-col items-center gap-2 rounded-2xl py-1 transition-colors hover:bg-[var(--fill)]"
              >
                <div className="well relative h-[64px] w-2.5 overflow-hidden rounded-full lg:h-auto lg:min-h-[64px] lg:flex-1">
                  <motion.div
                    className="absolute inset-x-0 bottom-0 rounded-full"
                    style={{ background: `linear-gradient(0deg, ${riskMeta[risk].color}, color-mix(in srgb, ${riskMeta[risk].color} 60%, white))`, boxShadow: `0 0 10px ${riskMeta[risk].color}` }}
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(ratio * 100, ratio > 0 ? 8 : 0)}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.1 + i * 0.04 }}
                  />
                </div>
                <AppIcon icon={s.icon} hue={s.hue} size={26} className="transition-transform group-hover:scale-110" />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function Stat({ label, value, unit, strong }: { label: string; value: number; unit: string; strong?: boolean }) {
  return (
    <div>
      <dt className="text-[12px] font-medium text-fg-2">{label}</dt>
      <dd className={`flex items-baseline gap-0.5 font-semibold tracking-tight ${strong ? 'text-[24px] leading-tight' : 'text-[17px]'}`}>
        <AnimatedNumber value={value} />
        <span className="text-[0.7em] text-fg-2">{unit}</span>
      </dd>
    </div>
  )
}
