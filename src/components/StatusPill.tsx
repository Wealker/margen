import type { Risk } from '../lib/calc'
import { riskMeta } from '../lib/calc'

export function StatusPill({ risk, className = '' }: { risk: Risk; className?: string }) {
  const m = riskMeta[risk]
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-full pl-2 pr-2.5 text-[12px] font-semibold tracking-tight ${className}`}
      style={{ color: m.color, background: m.soft }}
    >
      <span className="size-1.5 rounded-full" style={{ background: m.color, boxShadow: risk !== 'safe' ? `0 0 0 2px color-mix(in srgb, ${m.color} 25%, transparent)` : undefined }} />
      {m.short}
    </span>
  )
}
