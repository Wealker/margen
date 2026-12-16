import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { AppIcon } from '../components/AppIcon'
import { Chip, NumberStepper, PrimaryButton } from '../components/Fields'
import { PageHeader } from '../components/PageHeader'
import { SegmentBar } from '../components/SegmentBar'
import { Section, Sheet } from '../components/Sheet'
import { StatusPill } from '../components/StatusPill'
import { pointerSheen } from '../components/usePointerSheen'
import { describe, limitFrom, riskMeta } from '../lib/calc'
import { fmt } from '../lib/format'
import { useStore } from '../store/store'

const PRESETS = [5, 10, 15, 20]

export function CalculatorView() {
  const { state, commit } = useStore()
  const [total, setTotal] = useState(190)
  const [percent, setPercent] = useState(10)
  const [absences, setAbsences] = useState(0)
  const [picking, setPicking] = useState(false)

  const limit = limitFrom(total, percent)
  const { avail, risk } = describe({ limit, absences })
  const maxSafe = Math.max(0, Math.ceil(limit) - 1)
  const color = risk === 'safe' ? 'var(--fg)' : riskMeta[risk].color

  return (
    <>
      <PageHeader eyebrow="Herramienta" title="Calculadora" />
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-6">
        <section className="glass p-4 sm:p-5" style={{ ['--r' as string]: '30px' }}>
          <Section title="Horas totales del módulo">
            <NumberStepper value={total} onChange={setTotal} step={1} min={1} max={2000} label="horas lectivas" />
          </Section>
          <Section title="Porcentaje permitido">
            <div className="box flex items-center gap-2 p-2">
              <div className="flex flex-1 flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <Chip key={p} active={percent === p} onClick={() => setPercent(p)} className="flex-1">
                    {p} %
                  </Chip>
                ))}
              </div>
            </div>
            <div className="mt-2">
              <NumberStepper value={percent} onChange={setPercent} step={1} min={1} max={100} unit="%" label="personalizado" size="md" />
            </div>
          </Section>
          <Section title="Faltas actuales">
            <NumberStepper value={absences} onChange={setAbsences} step={1} min={0} max={999} label="horas de falta" size="md" />
          </Section>
        </section>

        <motion.section
          layout
          onPointerMove={pointerSheen}
          className="glass glass-interactive p-5 sm:p-6 lg:sticky lg:top-10"
          style={{ ['--r' as string]: '30px' }}
        >
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-fg-2">Resultado</p>
            <StatusPill risk={risk} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="box p-4">
              <p className="text-[13px] font-medium text-fg-2">Límite de faltas</p>
              <p className="mt-1 flex items-baseline gap-1">
                <AnimatedNumber value={limit} className="text-[36px] font-semibold leading-none tracking-[-0.04em]" />
                <span className="text-[16px] font-semibold text-fg-2">h</span>
              </p>
            </div>
            <div className="box p-4">
              <p className="text-[13px] font-medium text-fg-2">Puedes faltar</p>
              <p className="mt-1 flex items-baseline gap-1" style={{ color }}>
                <AnimatedNumber value={avail} className="text-[36px] font-semibold leading-none tracking-[-0.04em]" />
                <span className="text-[16px] font-semibold opacity-70">h</span>
              </p>
            </div>
          </div>

          <SegmentBar className="mt-5" limit={limit} absences={absences} risk={risk} />
          <div className="mt-2 flex justify-between text-[12px] text-fg-2">
            <span>0 h</span>
            <span className="num">límite {fmt(limit)}&nbsp;h</span>
          </div>

          <div className="mt-5 space-y-2 text-[14px] leading-relaxed text-fg-2">
            <p>
              Con <span className="num font-semibold text-fg">{fmt(total)}&nbsp;h</span> y un <span className="num font-semibold text-fg">{fmt(percent)} %</span>, pierdes la
              evaluación continua al llegar a <span className="num font-semibold text-fg">{fmt(limit)}&nbsp;h</span> de faltas.
            </p>
            <p>
              El máximo que puedes acumular sin alcanzarlo es <span className="num font-semibold text-fg">{maxSafe}&nbsp;h</span>.
            </p>
          </div>

          <div className="well mt-5 rounded-2xl px-4 py-3 font-mono text-[12.5px] leading-relaxed text-fg-2">
            <span className="text-fg">máx</span>(0, ⌈{fmt(limit)} − {fmt(absences)}⌉ − 1) = <span className="font-semibold" style={{ color }}>{avail}</span>
          </div>

          <PrimaryButton className="mt-5" onClick={() => setPicking(true)} disabled={state.subjects.length === 0}>
            Aplicar límite a una asignatura <ArrowRight size={18} />
          </PrimaryButton>
        </motion.section>
      </div>

      <Sheet open={picking} onClose={() => setPicking(false)} title={`Aplicar ${fmt(limit)} h`}>
        <p className="px-1 pb-2 text-[14px] text-fg-2">Elige la asignatura cuyo límite quieres sustituir.</p>
        <ul className="box divide-y divide-[var(--hairline)] overflow-hidden">
          {state.subjects.map((s) => (
            <li key={s.id}>
              <button
                onClick={() => {
                  commit({ type: 'update', id: s.id, patch: { limit } }, { message: `Límite actualizado`, detail: `${s.name}: ${fmt(s.limit)} → ${fmt(limit)} h`, tone: 'success' })
                  setPicking(false)
                }}
                className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors active:bg-[var(--fill)]"
              >
                <AppIcon icon={s.icon} hue={s.hue} size={34} />
                <span className="flex-1 truncate text-[16px] font-medium tracking-tight">{s.name}</span>
                <span className="num text-[14px] text-fg-2">
                  {fmt(s.limit)} h <ArrowRight size={13} className="inline" /> <span className="font-semibold text-fg">{fmt(limit)}&nbsp;h</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  )
}
