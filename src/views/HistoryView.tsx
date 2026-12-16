import { AnimatePresence, motion } from 'framer-motion'
import { Inbox, Undo2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppIcon } from '../components/AppIcon'
import { PageHeader } from '../components/PageHeader'
import { Pressable } from '../components/Pressable'
import { fmt, parseISO, relativeDay, shortDate, time, todayISO } from '../lib/format'
import type { HistoryEntry } from '../lib/types'
import { useStore } from '../store/store'
import { pointerSheen } from '../components/usePointerSheen'

function weekStart(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const dow = (x.getDay() + 6) % 7 // lunes = 0
  x.setDate(x.getDate() - dow)
  return x
}

function WeeklyChart({ history }: { history: HistoryEntry[] }) {
  const weeks = useMemo(() => {
    const now = weekStart(new Date())
    const buckets = Array.from({ length: 8 }, (_, i) => {
      const start = new Date(now)
      start.setDate(start.getDate() - (7 - i) * 7)
      return { start, total: 0 }
    })
    for (const h of history) {
      if (h.delta <= 0) continue
      const ws = weekStart(parseISO(h.date)).getTime()
      const b = buckets.find((x) => x.start.getTime() === ws)
      if (b) b.total += h.delta
    }
    return buckets
  }, [history])
  const max = Math.max(1, ...weeks.map((w) => w.total))
  const thisWeek = weeks[7].total
  const total = history.reduce((a, h) => a + Math.max(0, h.delta), 0)

  return (
    <section onPointerMove={pointerSheen} className="glass glass-interactive p-5 lg:p-6" style={{ ['--r' as string]: '30px' }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-fg-2">Esta semana</p>
          <p className="num text-[34px] font-semibold leading-tight tracking-[-0.035em]">
            {fmt(thisWeek)} <span className="text-[18px] text-fg-2">h</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-[13px] font-medium text-fg-2">Total registrado</p>
          <p className="num text-[20px] font-semibold tracking-tight">{fmt(total)}&nbsp;h</p>
        </div>
      </div>
      <div className="mt-5 flex h-[96px] items-end gap-2">
        {weeks.map((w, i) => {
          const current = i === 7
          return (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="num text-[11px] font-semibold text-fg-2">{w.total > 0 ? fmt(w.total) : ''}</span>
              <motion.div
                className="w-full max-w-[34px] rounded-[8px]"
                style={{
                  background: current
                    ? 'linear-gradient(180deg, color-mix(in srgb, var(--accent) 60%, white), var(--accent))'
                    : 'var(--fill-2)',
                  boxShadow: current ? '0 6px 16px -6px var(--accent)' : undefined,
                }}
                initial={{ height: 4 }}
                animate={{ height: `${Math.max(6, (w.total / max) * 64)}px` }}
                transition={{ type: 'spring', stiffness: 160, damping: 20, delay: i * 0.03 }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-2 text-center text-[10px] font-medium text-fg-3">
        {weeks.map((w, i) => (
          <span key={i} className="flex-1 truncate">{i === 7 ? 'Esta' : shortDate(w.start)}</span>
        ))}
      </div>
    </section>
  )
}

export function HistoryView() {
  const { state, commit } = useStore()
  const [filter, setFilter] = useState<string | null>(null)
  const subjects = new Map(state.subjects.map((s) => [s.id, s]))

  const groups = useMemo(() => {
    const list = filter ? state.history.filter((h) => h.subjectId === filter) : state.history
    const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at)
    const map = new Map<string, HistoryEntry[]>()
    for (const h of sorted) {
      const arr = map.get(h.date) ?? []
      arr.push(h)
      map.set(h.date, arr)
    }
    return [...map.entries()]
  }, [state.history, filter])

  const used = useMemo(() => state.subjects.filter((s) => state.history.some((h) => h.subjectId === s.id)), [state.subjects, state.history])

  return (
    <>
      <PageHeader eyebrow="Registro" title="Historial" />
      <div className="lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="lg:sticky lg:top-10">
          <WeeklyChart history={state.history} />
          {used.length > 0 && (
            <div className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
              <FilterChip active={filter === null} onClick={() => setFilter(null)}>Todas</FilterChip>
              {used.map((s) => (
                <FilterChip key={s.id} active={filter === s.id} onClick={() => setFilter(filter === s.id ? null : s.id)}>
                  <AppIcon icon={s.icon} hue={s.hue} size={20} />
                  {s.name}
                </FilterChip>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 lg:mt-0">
          {groups.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <span className="glass grid size-16 place-items-center text-fg-2" style={{ ['--r' as string]: '22px' }}>
                <Inbox size={28} strokeWidth={1.8} />
              </span>
              <p className="mt-4 text-[17px] font-semibold tracking-tight">Sin registros todavía</p>
              <p className="mt-1 max-w-[280px] text-[14px] text-fg-2">Cada falta que añadas o quites aparecerá aquí, con su fecha, y podrás deshacerla.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {groups.map(([date, entries]) => (
                <motion.section key={date} layout className="mb-6">
                  <h3 className="mb-2 flex items-baseline justify-between px-2">
                    <span className="text-[15px] font-semibold tracking-tight">{relativeDay(date)}</span>
                    {date !== todayISO() && <span className="num text-[12px] text-fg-3">{date.split('-').reverse().join('/')}</span>}
                  </h3>
                  <div className="glass overflow-hidden" style={{ ['--r' as string]: '24px' }}>
                    <AnimatePresence initial={false}>
                      {entries.map((h, i) => {
                        const s = subjects.get(h.subjectId)
                        return (
                          <motion.div
                            key={h.id}
                            layout
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 40 }}
                          >
                            <div className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? 'border-t border-hairline' : ''}`}>
                              {s ? <AppIcon icon={s.icon} hue={s.hue} size={36} /> : <AppIcon icon="BookOpen" hue="graphite" size={36} />}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[15px] font-semibold tracking-tight">{s?.name ?? h.subjectName}</p>
                                <p className="truncate text-[13px] text-fg-2">
                                  {h.kind === 'set' ? `Ajuste manual · ${fmt(h.before)} → ${fmt(h.after)} h` : `${fmt(h.after)} h acumuladas`} · {time(h.at)}
                                  {!s && ' · eliminada'}
                                </p>
                              </div>
                              <span className="num shrink-0 text-[17px] font-semibold tracking-tight" style={{ color: h.delta > 0 ? 'var(--fg)' : 'var(--risk-safe)' }}>
                                {h.delta > 0 ? '+' : '−'}{fmt(Math.abs(h.delta))} h
                              </span>
                              <Pressable
                                aria-label={`Deshacer: ${h.delta > 0 ? '+' : '−'}${fmt(Math.abs(h.delta))} h en ${s?.name ?? h.subjectName}`}
                                disabled={!s}
                                onClick={() => commit({ type: 'revert', entryId: h.id }, { message: 'Registro deshecho', detail: `${s?.name} · ${h.delta > 0 ? '−' : '+'}${fmt(Math.abs(h.delta))} h` })}
                                scale={0.85}
                                className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--fill)] text-fg-2 transition-colors hover:text-[var(--accent)] disabled:opacity-30"
                              >
                                <Undo2 size={16} strokeWidth={2.2} />
                              </Pressable>
                            </div>
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                  </div>
                </motion.section>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </>
  )
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      onClick={onClick}
      scale={0.94}
      aria-pressed={active}
      className={`glass flex h-10 shrink-0 items-center gap-2 whitespace-nowrap pl-2.5 pr-3.5 text-[14px] font-semibold tracking-tight ${active ? '' : 'glass-lens'}`}
      style={{
        ['--r' as string]: '9999px',
        ['--glass-blur' as string]: '12px',
        ...(active ? { background: 'var(--accent)', color: 'white' } : {}),
      }}
    >
      {children}
    </Pressable>
  )
}
