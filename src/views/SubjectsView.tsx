import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Settings2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EmptySubjects } from '../components/EmptySubjects'
import { PageHeader } from '../components/PageHeader'
import { Pressable } from '../components/Pressable'
import { Segmented } from '../components/Segmented'
import { SubjectCard } from '../components/SubjectCard'
import { SummaryPanel } from '../components/SummaryPanel'
import { describe, riskRank } from '../lib/calc'
import { longToday } from '../lib/format'
import type { SortMode, Subject } from '../lib/types'
import { useStore } from '../store/store'

function sortSubjects(list: Subject[], mode: SortMode) {
  const byName = (a: Subject, b: Subject) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
  const copy = [...list]
  if (mode === 'name') return copy.sort(byName)
  if (mode === 'absences') return copy.sort((a, b) => b.absences - a.absences || byName(a, b))
  return copy.sort((a, b) => {
    const da = describe(a)
    const db = describe(b)
    return riskRank[db.risk] - riskRank[da.risk] || da.avail - db.avail || db.ratio - da.ratio || byName(a, b)
  })
}

const SORT_OPTIONS: Array<{ value: SortMode; label: string; aria: string }> = [
  { value: 'risk', label: 'Riesgo', aria: 'Ordenar por riesgo' },
  { value: 'name', label: 'Nombre', aria: 'Ordenar por nombre' },
  { value: 'absences', label: 'Faltas', aria: 'Ordenar por faltas' },
]

export function SubjectsView({ onOpen, onNew, onSettings, onCalculator }: { onOpen: (id: string, focus?: 'absences') => void; onNew: () => void; onSettings: () => void; onCalculator: () => void }) {
  const { state, dispatch } = useStore()
  const onSort = useCallback((v: SortMode) => dispatch({ type: 'sort', sort: v }), [dispatch])
  // El orden se congela mientras pulsas + / − para que la tarjeta no se mueva bajo el dedo;
  // se recoloca con una animación poco después de la última interacción.
  const [order, setOrder] = useState(() => sortSubjects(state.subjects, state.sort).map((s) => s.id))
  const lastSort = useRef(state.sort)
  useEffect(() => {
    const target = sortSubjects(state.subjects, state.sort).map((s) => s.id)
    const sameSet = target.length === order.length && target.every((id) => order.includes(id))
    if (!sameSet || lastSort.current !== state.sort) {
      lastSort.current = state.sort
      setOrder(target)
      return
    }
    if (target.join() === order.join()) return
    const t = setTimeout(() => setOrder(target), 1400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.subjects, state.sort])
  const sorted = useMemo(() => {
    const byId = new Map(state.subjects.map((s) => [s.id, s]))
    return order.map((id) => byId.get(id)).filter((s): s is Subject => !!s)
  }, [order, state.subjects])

  return (
    <>
      <PageHeader
        eyebrow={longToday()}
        title="Margen"
        accessory={
          <Pressable
            onClick={onSettings}
            aria-label="Ajustes"
            className="glass glass-lens grid size-11 place-items-center lg:hidden"
            style={{ ['--r' as string]: '9999px' }}
          >
            <Settings2 size={20} />
          </Pressable>
        }
      />

      {state.subjects.length === 0 ? (
        <EmptySubjects onNew={onNew} onCalculator={onCalculator} />
      ) : (
        <>
          <SummaryPanel subjects={state.subjects} />

          <div className="mb-3 mt-9 flex items-center justify-between gap-3 px-1">
            <h2 className="text-[20px] font-bold tracking-[-0.025em] min-[400px]:text-[22px]">Asignaturas</h2>
            <Segmented<SortMode>
              id="sort"
              size="sm"
              value={state.sort}
              onChange={onSort}
              options={SORT_OPTIONS}
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:gap-4 2xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
                {sorted.map((s, i) => (
                <SubjectCard key={s.id} subject={s} index={i} onOpen={onOpen} />
                ))}
              </AnimatePresence>
              <motion.button
                layout="position"
                layoutDependency={sorted.length}
                onClick={onNew}
                whileTap={{ scale: 0.97 }}
                className="group flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[30px] border-[1.5px] border-dashed border-[var(--fill-2)] text-fg-2 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] md:min-h-[236px]"
              >
                <span className="grid size-11 place-items-center rounded-full bg-[var(--fill)] transition-transform group-hover:scale-110">
                  <Plus size={22} strokeWidth={2.2} />
                </span>
                <span className="text-[15px] font-semibold tracking-tight">Nueva asignatura</span>
              </motion.button>
          </div>
        </>
      )}
    </>
  )
}
