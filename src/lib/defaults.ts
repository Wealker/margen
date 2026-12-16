import type { AppState } from './types'

/** Estado inicial: sin asignaturas. Cada persona añade las suyas con su límite. */
export function defaultState(): AppState {
  return { version: 1, subjects: [], history: [], sort: 'risk', theme: 'system' }
}
