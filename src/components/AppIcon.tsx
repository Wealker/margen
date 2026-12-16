import { HUES } from '../lib/hues'
import { iconFor } from '../lib/icons'
import type { Hue } from '../lib/types'

export function AppIcon({ icon, hue, size = 44, className = '' }: { icon: string; hue: Hue; size?: number; className?: string }) {
  const Icon = iconFor(icon)
  const h = HUES[hue] ?? HUES.blue
  return (
    <span
      className={`app-icon shrink-0 ${className}`}
      style={{
        width: size, height: size,
        borderRadius: size * 0.3,
        ['--h1' as string]: h.light,
        ['--h2' as string]: h.base,
      }}
    >
      <Icon size={size * 0.5} strokeWidth={2} absoluteStrokeWidth={false} />
    </span>
  )
}
