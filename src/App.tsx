import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Background } from './components/Background'
import { Sidebar } from './components/Sidebar'
import { summarize } from './components/SummaryPanel'
import { TabBar } from './components/TabBar'
import { Toaster } from './components/Toaster'
import { useIsDesktop } from './hooks/useMediaQuery'
import { useThemeSync } from './hooks/useTheme'
import type { Risk } from './lib/calc'
import type { View } from './lib/types'
import { QuickLogSheet } from './sheets/QuickLogSheet'
import { SettingsSheet } from './sheets/SettingsSheet'
import { SubjectSheet } from './sheets/SubjectSheet'
import { useAppState } from './store/store'
import { CalculatorView } from './views/CalculatorView'
import { HistoryView } from './views/HistoryView'
import { SubjectsView } from './views/SubjectsView'

const MOOD: Record<Risk, string> = { safe: '#9db4ff', warning: '#ffb44d', danger: '#ff6a5c', lost: '#ff4d7a' }

export default function App() {
  useThemeSync()
  const desktop = useIsDesktop()
  const state = useAppState()
  const [view, setView] = useState<View>('subjects')
  const [editor, setEditor] = useState<{ open: boolean; id: string | null; focus?: 'absences' }>({ open: false, id: null })
  const [quickLog, setQuickLog] = useState(false)
  const [settings, setSettings] = useState(false)

  const mood = useMemo(() => MOOD[summarize(state.subjects).worst], [state.subjects])

  const go = useCallback((v: View) => {
    setView(v)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  const openSubject = useCallback((id: string, focus?: 'absences') => setEditor({ open: true, id, focus }), [])
  const closeEditor = useCallback(() => setEditor((e) => ({ ...e, open: false })), [])
  const closeQuick = useCallback(() => setQuickLog(false), [])
  const closeSettings = useCallback(() => setSettings(false), [])
  // Sin asignaturas, «registrar falta» lleva directamente a crear la primera.
  const empty = state.subjects.length === 0
  const openQuick = useCallback(() => (empty ? setEditor({ open: true, id: null }) : setQuickLog(true)), [empty])
  const openCalculator = useCallback(() => go('calculator'), [go])
  const openSettings = useCallback(() => setSettings(true), [])
  const openNew = useCallback(() => setEditor({ open: true, id: null }), [])

  // Atajos de teclado en escritorio
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest('input, textarea, [role="dialog"]')) return
      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); setQuickLog(true) }
      if (e.key === '1') go('subjects')
      if (e.key === '2') go('history')
      if (e.key === '3') go('calculator')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [go])

  return (
    <MotionConfig reducedMotion="user">
      <Background mood={mood} />
      {desktop && <Sidebar view={view} onChange={go} onQuickLog={openQuick} onSettings={openSettings} />}

      <main className="pt-safe lg:pl-[296px]">
        <div className="mx-auto max-w-[1240px] px-4 pb-[calc(env(safe-area-inset-bottom)+120px)] sm:px-6 lg:px-10 lg:pb-16">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            >
              {view === 'subjects' && <SubjectsView onOpen={openSubject} onNew={openNew} onSettings={openSettings} onCalculator={openCalculator} />}
              {view === 'history' && <HistoryView />}
              {view === 'calculator' && <CalculatorView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <div className="edge-top lg:hidden" aria-hidden />
      {!desktop && <div className="edge-bottom" aria-hidden />}
      {!desktop && <TabBar view={view} onChange={go} onQuickLog={openQuick} />}
      <Toaster />

      <SubjectSheet open={editor.open} subjectId={editor.id} focus={editor.focus} onClose={closeEditor} />
      <QuickLogSheet open={quickLog} onClose={closeQuick} />
      <SettingsSheet open={settings} onClose={closeSettings} />
    </MotionConfig>
  )
}
