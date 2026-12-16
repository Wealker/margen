import type { Subject } from './types'

/**
 * Horas enteras que todavía se pueden faltar sin alcanzar el límite.
 * Al llegar al límite se pierde la evaluación continua, por eso se descuenta una hora.
 */
export function availableHours(limit: number, absences: number): number {
  return Math.max(0, Math.ceil(limit - absences) - 1)
}

export function consumption(limit: number, absences: number): number {
  if (limit <= 0) return absences > 0 ? 1 : 0
  return Math.min(1, Math.max(0, absences / limit))
}

export type Risk = 'safe' | 'warning' | 'danger' | 'lost'

export function riskOf(limit: number, absences: number): Risk {
  if (absences >= limit && limit > 0) return 'lost'
  if (limit <= 0) return absences > 0 ? 'lost' : 'safe'
  const avail = availableHours(limit, absences)
  const ratio = consumption(limit, absences)
  if (avail === 0 || ratio >= 0.85) return 'danger'
  if (ratio >= 0.5 || (absences > 0 && avail <= 2)) return 'warning'
  return 'safe'
}

export const riskRank: Record<Risk, number> = { safe: 0, warning: 1, danger: 2, lost: 3 }

export const riskMeta: Record<Risk, { label: string; short: string; color: string; soft: string }> = {
  safe: { label: 'Holgado', short: 'Holgado', color: 'var(--risk-safe)', soft: 'var(--risk-safe-soft)' },
  warning: { label: 'Atención', short: 'Atención', color: 'var(--risk-warning)', soft: 'var(--risk-warning-soft)' },
  danger: { label: 'Al límite', short: 'Al límite', color: 'var(--risk-danger)', soft: 'var(--risk-danger-soft)' },
  lost: { label: 'Evaluación continua perdida', short: 'Perdida', color: 'var(--risk-lost)', soft: 'var(--risk-lost-soft)' },
}

export function describe(s: Pick<Subject, 'limit' | 'absences'>) {
  const avail = availableHours(s.limit, s.absences)
  const ratio = consumption(s.limit, s.absences)
  const risk = riskOf(s.limit, s.absences)
  return { avail, ratio, risk }
}

/** Límite de faltas a partir de las horas totales del módulo y el porcentaje permitido. */
export function limitFrom(totalHours: number, percent: number): number {
  const raw = (totalHours * percent) / 100
  return Math.round(raw * 100) / 100
}
