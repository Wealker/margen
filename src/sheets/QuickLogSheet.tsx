import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, Check, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AppIcon } from '../components/AppIcon'
import { Chip, NumberStepper, PrimaryButton } from '../components/Fields'
import { SegmentBar } from '../components/SegmentBar'
import { Section, Sheet } from '../components/Sheet'
import { StatusPill } from '../components/StatusPill'
import { toastFor } from '../components/SubjectCard'
import { describe, riskMeta } from '../lib/calc'
import { fmt, parseISO, relativeDay, todayISO } from '../lib/format'
import { HUES } from '../lib/hues'
import { useStore } from '../store/store'

const yesterday = () => {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return todayISO(d)
}

export function QuickLogSheet({ open, initialSubject, onClose }: { open: boolean; initialSubject?: string; onClose: () => void }) {
  const { state, commit } = useStore()
  const [subjectId, setSubjectId] = useState<string | null>(null)
  const [amount, setAmount] = useState(1)
  const [date, setDate] = useState(todayISO())

  useEffect(() => {
    if (!open) return
    setSubjectId(initialSubject ?? null)
    setAmount(1)
    setDate(todayISO())
  }, [open, initialSubject])

  const subjects = useMemo(() => [...state.subjects].sort((a, b) => a.name.localeCompare(b.name, 'es')), [state.subjects])
  const subject = state.subjects.find((s) => s.id === subjectId)
  const after = subject ? describe({ limit: subject.limit, absences: subject.absences + amount }) : null
  const today = todayISO()
  const yest = yesterday()

  const submit = () => {
    if (!subject) return
    commit({ type: 'adjust', id: subject.id, delta: amount, date }, toastFor(subject, subject.absences + amount))
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Registrar falta"
      footer={
        <PrimaryButton onClick={submit} disabled={!subject}>
          {subject ? `Registrar ${fmt(amount)} h en ${subject.name}` : 'Elige una asignatura'}
        </PrimaryButton>
      }
    >
      <Section title="Asignatura">
        <div className="grid grid-cols-2 gap-2">
          {subjects.map((s) => {
            const active = s.id === subjectId
            const d = describe(s)
            return (
              <motion.button
                key={s.id}
                onClick={() => setSubjectId(s.id)}
                whileTap={{ scale: 0.96 }}
                aria-pressed={active}
                className="box relative flex items-center gap-2.5 p-2.5 text-left transition-shadow"
                style={active ? { boxShadow: `0 0 0 2px ${HUES[s.hue].base}, 0 8px 20px -10px ${HUES[s.hue].base}` } : undefined}
              >
                <AppIcon icon={s.icon} hue={s.hue} size={34} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold leading-tight tracking-tight">{s.name}</span>
                  <span className="num block text-[12px]" style={{ color: d.risk === 'safe' ? 'var(--fg-2)' : riskMeta[d.risk].color }}>
                    {d.risk === 'lost' ? 'Perdida' : `${d.avail} h libres`}
                  </span>
                </span>
                <AnimatePresence>
                  {active && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full text-white"
                      style={{ background: HUES[s.hue].base }}
                    >
                      <Check size={12} strokeWidth={3.5} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            )
          })}
        </div>
      </Section>

      <Section title="Horas">
        <NumberStepper value={amount} onChange={setAmount} min={0.5} max={12} label={amount === 1 ? 'hora de falta' : 'horas de falta'} />
      </Section>

      <Section title="Fecha">
        <div className="flex flex-wrap items-center gap-2">
          <Chip active={date === today} onClick={() => setDate(today)}>Hoy</Chip>
          <Chip active={date === yest} onClick={() => setDate(yest)}>Ayer</Chip>
          <label className="relative">
            <span
              className="flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold tracking-tight"
              style={date !== today && date !== yest ? { background: 'var(--accent)', color: 'white' } : { background: 'var(--fill)' }}
            >
              <CalendarDays size={15} />
              {date !== today && date !== yest ? relativeDay(date) : 'Otro día'}
            </span>
            <input
              type="date"
              value={date}
              max={today}
              onChange={(e) => e.target.value && setDate(e.target.value)}
              aria-label="Elegir fecha"
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        </div>
        <p className="mt-2 px-1 text-[13px] text-fg-2">{parseISO(date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </Section>

      <AnimatePresence initial={false}>
        {subject && after && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5">
            <div className="box p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] text-fg-2">
                  Después: <span className="num font-semibold text-fg">{fmt(subject.absences + amount)}</span> de {fmt(subject.limit)} h
                </span>
                <StatusPill risk={after.risk} />
              </div>
              <SegmentBar className="mt-3" limit={subject.limit} absences={subject.absences + amount} risk={after.risk} height={8} />
              {(after.risk === 'lost' || after.avail === 0) && (
                <p className="mt-3 flex items-start gap-2 text-[13px] font-medium" style={{ color: riskMeta[after.risk].color }}>
                  <TriangleAlert size={16} className="mt-px shrink-0" />
                  {after.risk === 'lost' ? 'Con este registro perderás la evaluación continua.' : 'Te quedarás sin margen en esta asignatura.'}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Sheet>
  )
}
