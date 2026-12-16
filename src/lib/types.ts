export type Hue =
  | 'blue' | 'indigo' | 'purple' | 'pink' | 'red' | 'orange'
  | 'yellow' | 'green' | 'mint' | 'teal' | 'cyan' | 'graphite'

export interface Subject {
  id: string
  name: string
  icon: string
  hue: Hue
  /** Límite de faltas (10 % de las horas del módulo). Puede tener decimales. */
  limit: number
  /** Horas de falta acumuladas. */
  absences: number
  createdAt: number
}

export type HistoryKind = 'add' | 'remove' | 'set'

export interface HistoryEntry {
  id: string
  subjectId: string
  subjectName: string
  kind: HistoryKind
  delta: number
  before: number
  after: number
  /** Día al que corresponde la falta (AAAA-MM-DD). */
  date: string
  /** Momento en que se registró. */
  at: number
}

export type SortMode = 'risk' | 'name' | 'absences'
export type ThemePref = 'system' | 'light' | 'dark'
export type View = 'subjects' | 'history' | 'calculator'

export interface AppState {
  version: 1
  subjects: Subject[]
  history: HistoryEntry[]
  sort: SortMode
  theme: ThemePref
}
