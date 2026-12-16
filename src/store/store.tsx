import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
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
  | { type: 'removeAll' }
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
    case 'removeAll':
      return { ...state, subjects: [], history: [] }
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

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function load(): AppState {
  try {
    const raw = readRaw()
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

interface Actions {
  /** Aplica una acción guardando una instantánea para poder deshacerla desde el aviso. */
  commit: (action: Action, toast?: { message: string; detail?: string; tone?: ToastTone; undoable?: boolean }) => void
  dispatch: (action: Action) => void
  notify: (t: Omit<Toast, 'id' | 'tone'> & { tone?: ToastTone }) => void
  dismissToast: () => void
  undo: () => void
}

/*
 * Tres contextos separados: así, pulsar «+» solo vuelve a pintar la tarjeta que cambia
 * (las tarjetas solo consumen las acciones, que son estables) y el aviso no repinta la lista.
 */
const StateCtx = createContext<AppState | null>(null)
const ActionsCtx = createContext<Actions | null>(null)
const ToastCtx = createContext<Toast | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  const [toast, setToast] = useState<Toast | null>(null)
  const stateRef = useRef(state)
  stateRef.current = state
  const toastRef = useRef(toast)
  toastRef.current = toast

  /*
   * Persistencia.
   *  · Solo se escribe cuando ESTA copia de la app cambia algo (y diferido 250 ms para no
   *    bloquear la pulsación). Nunca se reescribe el estado en memoria al ocultarse o
   *    cerrarse: si había otra copia abierta (otra pestaña, o una instancia antigua que
   *    seguía en memoria) con datos más viejos, los habría vuelto a imponer.
   *  · Si otra copia guarda, esta se sincroniza (evento storage, y al volver a primer plano
   *    por si el sistema la tenía suspendida).
   */
  const lastJson = useRef<string | null>(null)
  const pending = useRef<{ timer: number; write: () => void } | null>(null)
  // Sin nada guardado aún no se escribe hasta el primer cambio real.
  if (lastJson.current === null) lastJson.current = readRaw() ?? JSON.stringify(state)

  useEffect(() => {
    const json = JSON.stringify(state)
    if (json === lastJson.current) return
    const write = () => {
      pending.current = null
      try {
        localStorage.setItem(KEY, json)
        lastJson.current = json
      } catch {
        /* cuota excedida o modo privado */
      }
    }
    if (pending.current) clearTimeout(pending.current.timer)
    pending.current = { timer: window.setTimeout(write, 250), write }
  }, [state])

  useEffect(() => {
    const flush = () => {
      const p = pending.current
      if (p) {
        clearTimeout(p.timer)
        p.write()
      }
    }
    const pull = (raw: string | null) => {
      if (!raw || raw === lastJson.current || pending.current) return
      let next: AppState | null = null
      try {
        next = sanitize(JSON.parse(raw))
      } catch {
        return
      }
      if (!next) return
      lastJson.current = JSON.stringify(next)
      dispatch({ type: 'replace', state: next })
      setToast(null) // su «Deshacer» apuntaría a datos ya sustituidos
    }
    const onStorage = (e: StorageEvent) => e.key === KEY && pull(e.newValue)
    const onVisibility = () => (document.visibilityState === 'hidden' ? flush() : pull(readRaw()))
    const onShow = () => pull(readRaw())
    addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', onVisibility)
    addEventListener('pageshow', onShow)
    addEventListener('pagehide', flush)
    return () => {
      removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisibility)
      removeEventListener('pageshow', onShow)
      removeEventListener('pagehide', flush)
    }
  }, [])

  const actions = useMemo<Actions>(() => ({
    dispatch,
    notify: (t) => setToast({ id: uid(), tone: 'neutral', ...t }),
    commit: (action, t) => {
      const snapshot = stateRef.current
      dispatch(action)
      // Si ya hay un aviso visible se actualiza en su sitio (mismo id): pulsar «+» varias
      // veces seguidas no vuelve a montar ni a animar la entrada del aviso.
      if (t) setToast((prev) => ({ id: prev?.id ?? uid(), tone: t.tone ?? 'neutral', message: t.message, detail: t.detail, undo: t.undoable === false ? undefined : snapshot }))
    },
    undo: () => {
      const t = toastRef.current
      if (t?.undo) dispatch({ type: 'replace', state: { ...t.undo, theme: stateRef.current.theme, sort: stateRef.current.sort } })
      setToast(null)
    },
    dismissToast: () => setToast(null),
  }), [])

  return (
    <ActionsCtx.Provider value={actions}>
      <StateCtx.Provider value={state}>
        <ToastCtx.Provider value={toast}>{children}</ToastCtx.Provider>
      </StateCtx.Provider>
    </ActionsCtx.Provider>
  )
}

export function useActions() {
  const a = useContext(ActionsCtx)
  if (!a) throw new Error('useActions fuera de StoreProvider')
  return a
}

export function useAppState() {
  const s = useContext(StateCtx)
  if (!s) throw new Error('useAppState fuera de StoreProvider')
  return s
}

export const useToast = () => useContext(ToastCtx)

/** Estado + acciones, para pantallas que necesitan ambos. */
export function useStore() {
  return { state: useAppState(), ...useActions() }
}
