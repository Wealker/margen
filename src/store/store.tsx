import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import type { AppState, HistoryEntry, SortMode, Subject, ThemePref } from '../lib/types'
import { defaultState } from '../lib/defaults'
import { todayISO, uid } from '../lib/format'

const KEY = 'margen:v1'
const MAX_HISTORY = 1000
const round = (n: number) => Math.round(n * 100) / 100

type Action =
  | { type: 'adjust'; id: string; delta: number; date?: string }
  | { type: 'set'; id: string; value: number; date?: string }
  | { type: 'update'; id: string; patch: Partial<Pick<Subject, 'name' | 'icon' | 'hue' | 'limit'>> }
  | { type: 'add'; subject: Subject }
  | { type: 'remove'; id: string }
  | { type: 'revert'; entryId: string }
  | { type: 'sort'; sort: SortMode }
  | { type: 'theme'; theme: ThemePref }
  | { type: 'clearHistory' }
  | { type: 'replace'; state: AppState }

function record(state: AppState, s: Subject, before: number, after: number, date?: string): HistoryEntry[] {
  const delta = round(after - before)
  if (delta === 0) return state.history
  const entry: HistoryEntry = {
    id: uid(),
    subjectId: s.id,
    subjectName: s.name,
    kind: delta > 0 ? 'add' : 'remove',
    delta,
    before,
    after,
    date: date ?? todayISO(),
    at: Date.now(),
  }
  return [entry, ...state.history].slice(0, MAX_HISTORY)
}

function reducer(state: AppState, a: Action): AppState {
  switch (a.type) {
    case 'adjust':
    case 'set': {
      const s = state.subjects.find((x) => x.id === a.id)
      if (!s) return state
      const next = round(Math.max(0, a.type === 'set' ? a.value : s.absences + a.delta))
      if (next === s.absences) return state
      let history = record(state, s, s.absences, next, a.date)
      if (a.type === 'set' && history !== state.history) history = [{ ...history[0], kind: 'set' }, ...history.slice(1)]
      return {
        ...state,
        subjects: state.subjects.map((x) => (x.id === a.id ? { ...x, absences: next } : x)),
        history,
      }
    }
    case 'update':
      return {
        ...state,
        subjects: state.subjects.map((x) => (x.id === a.id ? { ...x, ...a.patch } : x)),
        history: a.patch.name
          ? state.history.map((h) => (h.subjectId === a.id ? { ...h, subjectName: a.patch.name! } : h))
          : state.history,
      }
    case 'add':
      return { ...state, subjects: [...state.subjects, a.subject] }
    case 'remove':
      return { ...state, subjects: state.subjects.filter((x) => x.id !== a.id) }
    case 'revert': {
      const e = state.history.find((h) => h.id === a.entryId)
      if (!e) return state
      return {
        ...state,
        subjects: state.subjects.map((x) =>
          x.id === e.subjectId ? { ...x, absences: round(Math.max(0, x.absences - e.delta)) } : x,
        ),
        history: state.history.filter((h) => h.id !== a.entryId),
      }
    }
    case 'sort':
      return { ...state, sort: a.sort }
    case 'theme':
      return { ...state, theme: a.theme }
    case 'clearHistory':
      return { ...state, history: [] }
    case 'replace':
      return a.state
  }
}

export function sanitize(raw: unknown): AppState | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Partial<AppState>
  if (!Array.isArray(r.subjects)) return null
  const base = defaultState()
  const subjects = r.subjects
    .filter((s): s is Subject => !!s && typeof s.id === 'string' && typeof s.name === 'string')
    .map((s) => ({
      ...s,
      limit: Number.isFinite(s.limit) ? Math.max(0, s.limit) : 0,
      absences: Number.isFinite(s.absences) ? Math.max(0, s.absences) : 0,
      icon: typeof s.icon === 'string' ? s.icon : 'BookOpen',
      hue: s.hue ?? 'blue',
      createdAt: s.createdAt ?? Date.now(),
    }))
  return {
    version: 1,
    subjects,
    history: Array.isArray(r.history) ? r.history.filter((h) => h && typeof h.id === 'string') : [],
    sort: r.sort === 'name' || r.sort === 'absences' || r.sort === 'risk' ? r.sort : base.sort,
    theme: r.theme === 'light' || r.theme === 'dark' || r.theme === 'system' ? r.theme : base.theme,
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = sanitize(JSON.parse(raw))
      if (s) return s
    }
  } catch {
    /* almacenamiento no disponible */
  }
  return defaultState()
}

export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger'
export interface Toast {
  id: string
  message: string
  detail?: string
  tone: ToastTone
  undo?: AppState
}

interface Store {
  state: AppState
  /** Aplica una acción guardando una instantánea para poder deshacerla desde el aviso. */
  commit: (action: Action, toast?: { message: string; detail?: string; tone?: ToastTone; undoable?: boolean }) => void
  dispatch: (action: Action) => void
  toast: Toast | null
  notify: (t: Omit<Toast, 'id' | 'tone'> & { tone?: ToastTone }) => void
  dismissToast: () => void
  undo: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  const [toast, setToast] = useState<Toast | null>(null)
  const stateRef = useRef(state)
  stateRef.current = state
  const toastRef = useRef(toast)
  toastRef.current = toast

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* cuota excedida o modo privado */
    }
  }, [state])

  const notify = useCallback<Store['notify']>((t) => {
    setToast({ id: uid(), tone: 'neutral', ...t })
  }, [])

  const commit = useCallback<Store['commit']>((action, t) => {
    const snapshot = stateRef.current
    dispatch(action)
    if (t) setToast({ id: uid(), tone: t.tone ?? 'neutral', message: t.message, detail: t.detail, undo: t.undoable === false ? undefined : snapshot })
  }, [])

  const undo = useCallback(() => {
    const t = toastRef.current
    if (t?.undo) dispatch({ type: 'replace', state: { ...t.undo, theme: stateRef.current.theme, sort: stateRef.current.sort } })
    setToast(null)
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  const value = useMemo(() => ({ state, commit, dispatch, toast, notify, dismissToast, undo }), [state, commit, toast, notify, dismissToast, undo])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore fuera de StoreProvider')
  return s
}
