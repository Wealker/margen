import { AnimatePresence, motion } from 'framer-motion'
import { useRef } from 'react'
import { fmt } from '../lib/format'

/** Número que rueda hacia arriba o hacia abajo según el sentido del cambio. */
export function AnimatedNumber({ value, className, format = fmt }: { value: number; className?: string; format?: (n: number) => string }) {
  const prev = useRef(value)
  const dir = value >= prev.current ? 1 : -1
  if (prev.current !== value) prev.current = value
  return (
    <span className={`relative inline-flex overflow-hidden num ${className ?? ''}`} style={{ verticalAlign: 'bottom' }}>
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.span
          key={value}
          custom={dir}
          variants={{
            enter: (d: number) => ({ y: d > 0 ? '70%' : '-70%', opacity: 0, filter: 'blur(4px)' }),
            center: { y: '0%', opacity: 1, filter: 'blur(0px)' },
            exit: (d: number) => ({ y: d > 0 ? '-70%' : '70%', opacity: 0, filter: 'blur(4px)' }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }}
          className="inline-block"
        >
          {format(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
