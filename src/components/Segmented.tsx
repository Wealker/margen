import { motion } from 'framer-motion'
import { memo, type ReactNode } from 'react'
import { springTap } from './Pressable'

interface Option<T extends string> { value: T; label: ReactNode; aria?: string }

/** Control segmentado con "gota" de cristal que se desliza a la opción activa. */
function SegmentedImpl<T extends string>({ id, value, options, onChange, size = 'md', className = '' }: {
  id: string
  value: T
  options: Option<T>[]
  onChange: (v: T, e: React.MouseEvent) => void
  size?: 'sm' | 'md'
  className?: string
}) {
  const h = size === 'sm' ? 'h-8 text-[13px]' : 'h-9 text-[14px]'
  return (
    <div role="radiogroup" className={`well relative inline-flex rounded-full p-[3px] ${className}`}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            aria-label={o.aria}
            onClick={(e) => onChange(o.value, e)}
            className={`relative flex-1 ${h} rounded-full ${size === 'sm' ? 'px-3' : 'px-3.5'} font-semibold tracking-tight transition-colors duration-300 ${active ? 'text-fg' : 'text-fg-2 hover:text-fg'}`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="glass glass-lens absolute inset-0"
                style={{ ['--r' as string]: '9999px', ['--glass-blur' as string]: '6px' }}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <motion.span className="relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap" whileTap={{ scale: 0.92 }} transition={springTap}>
              {o.label}
            </motion.span>
          </button>
        )
      })}
    </div>
  )
}

/** Memorizado: el indicador deslizante solo se vuelve a medir cuando cambian sus props. */
export const Segmented = memo(SegmentedImpl) as typeof SegmentedImpl
