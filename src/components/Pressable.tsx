import { motion, type HTMLMotionProps } from 'framer-motion'
import { forwardRef } from 'react'

export const springTap = { type: 'spring', stiffness: 520, damping: 30, mass: 0.6 } as const

type Props = HTMLMotionProps<'button'> & { scale?: number }

/** Botón con respuesta física: se hunde al pulsar y rebota al soltar. */
export const Pressable = forwardRef<HTMLButtonElement, Props>(function Pressable(
  { scale = 0.94, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale }}
      transition={springTap}
      {...rest}
    />
  )
})
