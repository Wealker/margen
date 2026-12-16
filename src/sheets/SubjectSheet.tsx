import { AnimatePresence, motion } from 'framer-motion'
import { Calculator, Check, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AppIcon } from '../components/AppIcon'
import { Chip, NumberStepper, PrimaryButton } from '../components/Fields'
import { Pressable } from '../components/Pressable'
import { SegmentBar } from '../components/SegmentBar'
import { Section, Sheet } from '../components/Sheet'
import { StatusPill } from '../components/StatusPill'
import { describe, limitFrom } from '../lib/calc'
import { fmt, relativeDay, uid } from '../lib/format'
import { HUE_ORDER, HUES } from '../lib/hues'
import { ICON_NAMES, iconFor } from '../lib/icons'
import type { Hue, Subject } from '../lib/types'
import { useStore } from '../store/store'

interface Props {
  open: boolean
  /** null = nueva asignatura */
  subjectId: string | null
  focus?: 'absences'
  onClose: () => void
}

interface Draft {
  name: string
  icon: string
  hue: Hue
  limit: number
  absences: number
}

const blank: Draft = { name: '', icon: 'BookOpen', hue: 'blue', limit: 10, absences: 0 }

export function SubjectSheet({ open, subjectId, focus, onClose }: Props) {
  const { state, commit, dispatch } = useStore()
  const subject = subjectId ? state.subjects.find((s) => s.id === subjectId) : undefined
  const isNew = !subjectId
  const [draft, setDraft] = useState<Draft>(blank)
  const [calcOpen, setCalcOpen] = useState(false)
  const [total, setTotal] = useState(190)
  const [percent, setPercent] = useState(10)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!open) return
    setConfirmDelete(false)
    setCalcOpen(false)
    if (subject) setDraft({ name: subject.name, icon: subject.icon, hue: subject.hue, limit: subject.limit, absences: subject.absences })
    else {
      const used = new Set(state.subjects.map((s) => s.hue))
      setDraft({ ...blank, hue: HUE_ORDER.find((h) => !used.has(h)) ?? 'blue' })
    }
    // Solo al abrir: los cambios externos no deben pisar el borrador.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, subjectId])

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const { avail, risk } = describe(draft)
  const history = useMemo(() => (subjectId ? state.history.filter((h) => h.subjectId === subjectId).slice(0, 5) : []), [state.history, subjectId])
  const valid = draft.name.trim().length > 0 && draft.limit > 0

  const save = () => {
    if (!valid) return
    const name = draft.name.trim()
    if (isNew) {
      const s: Subject = { id: uid(), name, icon: draft.icon, hue: draft.hue, limit: draft.limit, absences: draft.absences, createdAt: Date.now() }
      commit({ type: 'add', subject: s }, { message: `${name} añadida`, tone: 'success' })
    } else if (subject) {
      const patch: Partial<Draft> = {}
      if (name !== subject.name) patch.name = name
      if (draft.icon !== subject.icon) patch.icon = draft.icon
      if (draft.hue !== subject.hue) patch.hue = draft.hue
      if (draft.limit !== subject.limit) patch.limit = draft.limit
      const absChanged = draft.absences !== subject.absences
      const hasPatch = Object.keys(patch).length > 0
      if (hasPatch || absChanged) {
        const toast = { message: 'Cambios guardados', detail: name, tone: 'success' as const }
        if (hasPatch) commit({ type: 'update', id: subject.id, patch }, toast)
        if (absChanged) {
          if (hasPatch) dispatch({ type: 'set', id: subject.id, value: draft.absences })
          else commit({ type: 'set', id: subject.id, value: draft.absences }, toast)
        }
      }
    }
    onClose()
  }

  const remove = () => {
    if (!subject) return
    if (!confirmDelete) return setConfirmDelete(true)
    commit({ type: 'remove', id: subject.id }, { message: `${subject.name} eliminada`, tone: 'neutral' })
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title={isNew ? 'Nueva asignatura' : 'Editar asignatura'} onConfirm={save} confirmDisabled={!valid}>
      {/* Vista previa en vivo */}
      <div className="box flex flex-col items-center px-4 pb-5 pt-6 text-center">
        <motion.div key={`${draft.icon}-${draft.hue}`} initial={{ scale: 0.8, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>
          <AppIcon icon={draft.icon} hue={draft.hue} size={68} />
        </motion.div>
        <input
          value={draft.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Nombre de la asignatura"
          aria-label="Nombre de la asignatura"
          autoFocus={isNew}
          maxLength={40}
          className="mt-3 w-full bg-transparent text-center text-[24px] font-bold tracking-[-0.025em] outline-none placeholder:text-[var(--fg-3)]"
        />
        <div className="mt-2 flex items-center gap-2 text-[14px] text-fg-2">
          <StatusPill risk={risk} />
          <span>
            <span className="num font-semibold text-fg">{avail}</span> h disponibles
          </span>
        </div>
        <SegmentBar className="mt-4 w-full" limit={draft.limit} absences={draft.absences} risk={risk} height={8} />
      </div>

      <Section title="Faltas acumuladas">
        <NumberStepper value={draft.absences} onChange={(n) => set('absences', n)} label="horas de falta" autoFocus={focus === 'absences'} max={999} id="absences-input" />
      </Section>

      <Section
        title="Límite de faltas"
        aside={
          <button onClick={() => setCalcOpen((v) => !v)} className="flex items-center gap-1 text-[14px] font-semibold" style={{ color: 'var(--accent)' }}>
            <Calculator size={15} /> {calcOpen ? 'Ocultar' : 'Calcular'}
          </button>
        }
      >
        <NumberStepper value={draft.limit} onChange={(n) => set('limit', n)} label="10 % de las horas del módulo" min={0.5} max={999} />
        <AnimatePresence initial={false}>
          {calcOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 38 }}
              className="overflow-hidden"
            >
              <div className="box mt-2 space-y-3 p-3">
                <NumberStepper value={total} onChange={(n) => { setTotal(n); set('limit', limitFrom(n, percent)) }} label="horas totales del módulo" step={1} max={2000} size="md" />
                <div className="flex flex-wrap items-center gap-2 px-1">
                  <span className="mr-1 text-[13px] font-medium text-fg-2">Porcentaje</span>
                  {[5, 10, 15, 20].map((p) => (
                    <Chip key={p} active={percent === p} onClick={() => { setPercent(p); set('limit', limitFrom(total, p)) }}>
                      {p} %
                    </Chip>
                  ))}
                </div>
                <p className="px-1 text-[13px] text-fg-2">
                  {fmt(total)} h × {percent} % = <span className="num font-semibold text-fg">{fmt(limitFrom(total, percent))}&nbsp;h</span> de límite
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Section>

      <Section title="Color">
        <div className="box grid grid-cols-6 gap-2 p-3 sm:grid-cols-12">
          {HUE_ORDER.map((h) => (
            <button
              key={h}
              onClick={() => set('hue', h)}
              aria-label={HUES[h].label}
              aria-pressed={draft.hue === h}
              className="relative mx-auto grid size-9 place-items-center rounded-full transition-transform active:scale-90"
              style={{ background: `linear-gradient(180deg, ${HUES[h].light}, ${HUES[h].base})`, boxShadow: draft.hue === h ? `0 0 0 2.5px var(--bg), 0 0 0 4.5px ${HUES[h].base}` : 'inset 0 1px 0 rgb(255 255 255 / .4)' }}
            >
              {draft.hue === h && <Check size={16} strokeWidth={3} className="text-white" />}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Icono">
        <div className="box grid grid-cols-7 gap-1.5 p-3">
          {ICON_NAMES.map((name) => {
            const Icon = iconFor(name)
            const active = draft.icon === name
            return (
              <button
                key={name}
                onClick={() => set('icon', name)}
                aria-label={name}
                aria-pressed={active}
                className="mx-auto grid aspect-square w-full max-w-[46px] place-items-center rounded-[14px] transition-all active:scale-90"
                style={active ? { background: `linear-gradient(180deg, ${HUES[draft.hue].light}, ${HUES[draft.hue].base})`, color: 'white' } : { color: 'var(--fg-2)' }}
              >
                <Icon size={21} strokeWidth={1.9} />
              </button>
            )
          })}
        </div>
      </Section>

      {!isNew && history.length > 0 && (
        <Section title="Actividad reciente">
          <ul className="box divide-y divide-[var(--hairline)] overflow-hidden">
            {history.map((h) => (
              <li key={h.id} className="flex items-center gap-3 px-4 py-3">
                <span className="num w-14 text-[17px] font-semibold" style={{ color: h.delta > 0 ? 'var(--fg)' : 'var(--risk-safe)' }}>
                  {h.delta > 0 ? '+' : '−'}{fmt(Math.abs(h.delta))} h
                </span>
                <span className="flex-1 text-[14px] text-fg-2">{relativeDay(h.date)}{h.kind === 'set' ? ' · ajuste' : ''}</span>
                <Pressable
                  aria-label="Deshacer este registro"
                  onClick={() => {
                    commit({ type: 'revert', entryId: h.id }, { message: 'Registro deshecho', detail: draft.name })
                    setDraft((d) => ({ ...d, absences: Math.max(0, Math.round((d.absences - h.delta) * 100) / 100) }))
                  }}
                  className="grid size-9 place-items-center rounded-full bg-[var(--fill)] text-fg-2"
                >
                  <Undo2 size={16} />
                </Pressable>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {!isNew && (
        <div className="mt-7">
          <PrimaryButton tone="danger" onClick={remove}>
            <Trash2 size={18} /> {confirmDelete ? 'Toca de nuevo para eliminar' : 'Eliminar asignatura'}
          </PrimaryButton>
        </div>
      )}
    </Sheet>
  )
}
