import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, CircleCheck, Info, TriangleAlert, Undo2 } from 'lucide-react'
import { useEffect } from 'react'
import { useStore, type ToastTone } from '../store/store'
import { Pressable } from './Pressable'

const toneIcon: Record<ToastTone, { Icon: typeof Info; color: string }> = {
  neutral: { Icon: Info, color: 'var(--accent)' },
  success: { Icon: CircleCheck, color: 'var(--risk-safe)' },
  warning: { Icon: TriangleAlert, color: 'var(--risk-warning)' },
  danger: { Icon: CircleAlert, color: 'var(--risk-danger)' },
}

export function Toaster() {
  const { toast, dismissToast, undo } = useStore()

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(dismissToast, toast.tone === 'danger' ? 6000 : 4200)
    return () => clearTimeout(t)
  }, [toast, dismissToast])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+92px)] z-[45] flex justify-center px-3 lg:bottom-8 lg:left-[312px]">
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            layout
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 24, scale: 0.9, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 12, scale: 0.94, filter: 'blur(4px)', transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.1, bottom: 0.6 }}
            onDragEnd={(_, i) => i.offset.y > 30 && dismissToast()}
            className="glass glass-strong pointer-events-auto flex w-full max-w-[440px] items-center gap-3 py-2 pl-3.5 pr-2"
            style={{ ['--r' as string]: '9999px' }}
          >
            {(() => {
              const { Icon, color } = toneIcon[toast.tone]
              return <Icon size={22} strokeWidth={2.2} style={{ color }} className="shrink-0" />
            })()}
            <div className="min-w-0 flex-1 py-1">
              <p className="truncate text-[15px] font-semibold leading-tight tracking-tight">{toast.message}</p>
              {toast.detail && <p className="truncate text-[13px] leading-tight text-fg-2">{toast.detail}</p>}
            </div>
            {toast.undo && (
              <Pressable
                onClick={undo}
                className="flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[15px] font-semibold"
                style={{ color: 'var(--accent)', background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }}
              >
                <Undo2 size={17} strokeWidth={2.4} />
                Deshacer
              </Pressable>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
