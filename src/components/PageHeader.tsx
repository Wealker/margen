import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Título grande de iOS; cuando sale de la pantalla aparece un título compacto en la barra
 * superior (solo móvil). Se usa un IntersectionObserver en lugar de escuchar el scroll:
 * no se ejecuta nada en cada fotograma del desplazamiento, solo al cruzar el umbral.
 */
export function PageHeader({ eyebrow, title, accessory }: { eyebrow?: string; title: string; accessory?: ReactNode }) {
  const sentinel = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting), { rootMargin: '-44px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex h-[calc(env(safe-area-inset-top)+62px)] items-end justify-center pb-[28px] text-[17px] font-semibold tracking-tight transition-opacity duration-200 will-change-[opacity] lg:hidden"
        style={{
          opacity: compact ? 1 : 0,
          background: 'linear-gradient(to bottom, var(--bg) 0%, color-mix(in srgb, var(--bg) 88%, transparent) 62%, transparent)',
        }}
      >
        {title}
      </div>
      <header className="flex items-end justify-between gap-4 pb-5 pt-5 lg:pb-7 lg:pt-12">
        <div className="relative min-w-0">
          {eyebrow && <p className="mb-0.5 text-[13px] font-semibold uppercase tracking-[0.07em] text-fg-2">{eyebrow}</p>}
          <h1 className="text-[34px] font-bold leading-[1.1] tracking-[-0.03em] lg:text-[44px]">{title}</h1>
          <div ref={sentinel} className="absolute bottom-0 left-0 h-px w-px" />
        </div>
        {accessory && <div className="shrink-0 pb-1">{accessory}</div>}
      </header>
    </>
  )
}
