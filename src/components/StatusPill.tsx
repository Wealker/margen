import type { Risk } from '../lib/calc'
import { riskMeta } from '../lib/calc'

export function StatusPill({ risk, className = '' }: { risk: Risk; className?: string }) {
  const m = riskMeta[risk]
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-full pl-2 pr-2.5 text-[12px] font-semibold tracking-tight ${className}`}
      style={{ color: m.color, background: m.soft }}
    >
      <span className="relative flex size-1.5">
        {risk !== 'safe' && (
          <span className="absolute inset-0 rounded-full" style={{ background: m.color, animation: 'breathe 1.8s ease-in-out infinite', boxShadow: `0 0 6px ${m.color}` }} />
        )}
        <span className="relative size-1.5 rounded-full" style={{ background: m.color }} />
      </span>
      {m.short}
    </span>
  )
}
