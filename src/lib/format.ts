const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })
const nf2 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 })

export const fmt = (n: number) => nf.format(n)
export const fmt2 = (n: number) => nf2.format(n)
export const hours = (n: number) => `${nf.format(n)} h`
export const pct = (r: number) => `${Math.round(r * 100)} %`

export function todayISO(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

const dayFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
const dayFmtYear = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' })
const shortFmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' })

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function relativeDay(iso: string): string {
  const d = parseISO(iso)
  const today = parseISO(todayISO())
  const diff = Math.round((today.getTime() - d.getTime()) / 86400000)
  if (diff === 0) return 'Hoy'
  if (diff === 1) return 'Ayer'
  if (diff === -1) return 'Mañana'
  return cap(d.getFullYear() === today.getFullYear() ? dayFmt.format(d) : dayFmtYear.format(d))
}

export const longToday = () => cap(dayFmt.format(new Date()))
export const time = (ts: number) => timeFmt.format(new Date(ts))
export const shortDate = (d: Date) => shortFmt.format(d).replace('.', '')

export const uid = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

/** Interpreta números escritos con coma o punto decimal. */
export function parseNum(v: string): number | null {
  const t = v.replace(',', '.').trim()
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}
