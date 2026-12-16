import { motion, useScroll, useTransform } from 'framer-motion'
import type { ReactNode } from 'react'

/** Título grande de iOS; al desplazar, aparece un título compacto en la barra superior (solo móvil). */
export function PageHeader({ eyebrow, title, accessory }: { eyebrow?: string; title: string; accessory?: ReactNode }) {
  const { scrollY } = useScroll()
  const compact = useTransform(scrollY, [44, 76], [0, 1])
  const big = useTransform(scrollY, [0, 60], [1, 0.4])
  return (
    <>
      <motion.div
        aria-hidden
        style={{ opacity: compact }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex h-[calc(env(safe-area-inset-top)+44px)] items-end justify-center pb-2.5 text-[17px] font-semibold tracking-tight lg:hidden"
      >
        {title}
      </motion.div>
      <header className="flex items-end justify-between gap-4 pb-5 pt-5 lg:pb-7 lg:pt-12">
        <motion.div style={{ opacity: big }} className="min-w-0 lg:!opacity-100">
          {eyebrow && <p className="mb-0.5 text-[13px] font-semibold uppercase tracking-[0.07em] text-fg-2">{eyebrow}</p>}
          <h1 className="text-[34px] font-bold leading-[1.1] tracking-[-0.03em] lg:text-[44px]">{title}</h1>
        </motion.div>
        {accessory && <div className="shrink-0 pb-1">{accessory}</div>}
      </header>
    </>
  )
}
