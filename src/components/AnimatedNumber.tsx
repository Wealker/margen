import { memo, useState } from 'react'
import { fmt } from '../lib/format'

/**
 * Número que rueda hacia arriba o hacia abajo según el sentido del cambio.
 * La cifra que sale y la que entra se superponen en la misma celda de una rejilla y se
 * animan con CSS (transform/opacity): el compositor las ejecuta sin JavaScript y sin
 * medir el documento, de modo que pulsar «+» no provoca recálculos de layout.
 */
export const AnimatedNumber = memo(function AnimatedNumber({ value, className, format = fmt }: { value: number; className?: string; format?: (n: number) => string }) {
  const [s, set] = useState({ cur: value, prev: null as number | null, up: true, n: 0 })
  if (value !== s.cur) set({ cur: value, prev: s.cur, up: value > s.cur, n: s.n + 1 })

  return (
    <span className={`relative inline-grid overflow-hidden num ${className ?? ''}`} style={{ verticalAlign: 'bottom' }}>
      {s.prev !== null && (
        <span
          key={`p${s.n}`}
          aria-hidden
          className={`[grid-area:1/1] ${s.up ? 'num-out-up' : 'num-out-down'}`}
          onAnimationEnd={() => set((x) => (x.n === s.n ? { ...x, prev: null } : x))}
        >
          {format(s.prev)}
        </span>
      )}
      <span key={`c${s.n}`} className={`[grid-area:1/1] ${s.n === 0 ? '' : s.up ? 'num-in-up' : 'num-in-down'}`}>
        {format(s.cur)}
      </span>
    </span>
  )
})
