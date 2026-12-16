import { motion } from 'framer-motion'
import type { Risk } from '../lib/calc'
import { riskMeta } from '../lib/calc'

/**
 * Una píldora por hora de límite. Las rellenas son faltas, la última (rayada) es
 * la hora que haría perder la evaluación continua: las vacías antes de ella son
 * exactamente las horas que todavía se pueden faltar.
 */
export function SegmentBar({ limit, absences, risk, className = '', height = 10 }: { limit: number; absences: number; risk: Risk; className?: string; height?: number }) {
  const n = Math.ceil(limit)
  const color = riskMeta[risk].color
  if (n <= 0) return <div className={`well rounded-full ${className}`} style={{ height }} />

  if (n > 40) {
    const ratio = Math.min(1, absences / limit)
    return (
      <div className={`well relative overflow-hidden rounded-full ${className}`} style={{ height }}>
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: `linear-gradient(90deg, color-mix(in srgb, ${color} 70%, white), ${color})`, transformOrigin: 'left' }}
          initial={false}
          animate={{ width: `${ratio * 100}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 30 }}
        />
        <div className="hatch absolute inset-y-0 right-0 rounded-full" style={{ width: `${(1 / n) * 100}%` }} />
      </div>
    )
  }

  const gap = n > 24 ? 2 : 3
  return (
    <div className={`flex ${className}`} style={{ height, gap }} role="img" aria-label={`${absences} de ${limit} horas consumidas`}>
      {Array.from({ length: n }, (_, i) => {
        const fill = Math.min(1, Math.max(0, absences - i))
        const isLine = i === n - 1
        return (
          <div
            key={i}
            className={`relative flex-1 overflow-hidden rounded-full ${isLine && fill === 0 ? 'hatch' : 'well'}`}
          >
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                transformOrigin: 'left',
                background: `linear-gradient(180deg, color-mix(in srgb, ${color} 72%, white), ${color})`,
                boxShadow: `0 0 8px -1px ${color}`,
              }}
              initial={false}
              animate={{ scaleX: fill, opacity: fill > 0 ? 1 : 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30, delay: fill > 0 ? Math.min(i * 0.012, 0.25) : 0 }}
            />
          </div>
        )
      })}
    </div>
  )
}
