import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { Pressable } from './Pressable'

const spring = { type: 'spring', stiffness: 380, damping: 38, mass: 0.9 } as const

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  onConfirm?: () => void
  confirmDisabled?: boolean
  confirmLabel?: string
  footer?: ReactNode
}

let locks = 0

/**
 * Hoja flotante al estilo iOS 26: en móvil sube desde abajo, separada de los bordes,
 * y se descarta arrastrando el asa. En escritorio es un diálogo centrado.
 */
export function Sheet({ open, onClose, title, children, onConfirm, confirmDisabled, confirmLabel = 'Guardar', footer }: Props) {
  const desktop = useIsDesktop()
  const controls = useDragControls()

  useEffect(() => {
    if (!open) return
    locks++
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      if (--locks === 0) document.documentElement.style.overflow = ''
    }
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <div key="sheet" className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-[rgb(10_12_20/0.22)] dark:bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <div className="pointer-events-none absolute inset-0 flex items-end justify-center p-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:items-center lg:p-8">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className="glass glass-blur glass-strong pointer-events-auto flex max-h-[min(92dvh,860px)] w-full max-w-[540px] flex-col overflow-hidden"
              style={{ ['--r' as string]: desktop ? '34px' : '42px', ['--glass-blur' as string]: '24px' }}
              initial={desktop ? { opacity: 0, scale: 0.94, y: 16 } : { y: '105%' }}
              animate={desktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
              exit={desktop ? { opacity: 0, scale: 0.96, y: 8, transition: { duration: 0.18 } } : { y: '105%', transition: { type: 'spring', stiffness: 420, damping: 42 } }}
              transition={spring}
              drag={desktop ? false : 'y'}
              dragControls={controls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.85 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 650) onClose()
              }}
            >
              <header
                className="relative shrink-0 touch-none px-4 pb-2 pt-2.5 lg:pt-4"
                onPointerDown={(e) => !desktop && controls.start(e)}
              >
                {!desktop && <div className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-[var(--fill-2)]" />}
                <div className="flex items-center justify-between gap-3">
                  <Pressable
                    aria-label="Cerrar"
                    onClick={onClose}
                    className="glass glass-lens grid size-11 place-items-center text-fg"
                    style={{ ['--r' as string]: '9999px', ['--glass-blur' as string]: '8px' }}
                  >
                    <X size={20} strokeWidth={2.2} />
                  </Pressable>
                  <h2 className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold tracking-tight">{title}</h2>
                  {onConfirm ? (
                    <Pressable
                      aria-label={confirmLabel}
                      onClick={onConfirm}
                      disabled={confirmDisabled}
                      className="grid size-11 place-items-center rounded-full text-white transition-opacity disabled:opacity-35"
                      style={{ background: 'linear-gradient(180deg, color-mix(in srgb, var(--accent) 70%, white), var(--accent))', boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .45), 0 6px 16px -6px var(--accent)' }}
                    >
                      <Check size={21} strokeWidth={2.6} />
                    </Pressable>
                  ) : (
                    <span className="size-11" />
                  )}
                </div>
              </header>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5 pt-2 sm:px-5">{children}</div>
              {footer && <div className="shrink-0 px-4 pb-4 pt-1 sm:px-5">{footer}</div>}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** Grupo de ajustes con título, como las listas agrupadas de iOS. */
export function Section({ title, children, aside, className = '' }: { title?: string; children: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <section className={`mt-5 first:mt-1 ${className}`}>
      {(title || aside) && (
        <div className="mb-2 flex items-center justify-between px-1">
          {title && <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-fg-2">{title}</h3>}
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}
