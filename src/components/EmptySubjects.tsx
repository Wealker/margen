import { motion } from 'framer-motion'
import { BellRing, Calculator, Plus, PlusCircle, SlidersHorizontal } from 'lucide-react'
import { Logo } from './Logo'
import { PrimaryButton } from './Fields'
import { Pressable } from './Pressable'

const STEPS = [
  { Icon: SlidersHorizontal, color: '#0a84ff', title: 'Añade cada asignatura', text: 'Con su nombre y el límite de horas que puedes faltar.' },
  { Icon: PlusCircle, color: '#30b0c7', title: 'Apunta tus faltas', text: 'Suma o resta horas con un toque, o escríbelas a mano.' },
  { Icon: BellRing, color: '#ff9f0a', title: 'Margen te avisa', text: 'Verás cuántas horas te quedan antes de llegar al límite.' },
]

export function EmptySubjects({ onNew, onCalculator }: { onNew: () => void; onCalculator: () => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="glass mx-auto max-w-[560px] px-5 pb-3 pt-6 text-center lg:mt-4 lg:px-9 lg:pb-7 lg:pt-10"
    >
      <div className="flex justify-center">
        <Logo size={54} />
      </div>
      <h2 className="mt-4 text-[26px] font-bold leading-tight tracking-[-0.03em]">Empieza por tus asignaturas</h2>
      <p className="mx-auto mt-2 max-w-[380px] text-[15px] leading-snug text-fg-2">
        Todavía no hay ninguna. Añádelas una a una y lleva la cuenta de tus faltas sin pasarte del límite.
      </p>

      <ol className="mt-5 space-y-2 text-left lg:mt-7 lg:space-y-3">
        {STEPS.map(({ Icon, color, title, text }, i) => (
          <li key={title} className="box flex items-center gap-3.5 px-3.5 py-2.5 lg:py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] text-white" style={{ background: color }}>
              <Icon size={18} strokeWidth={2.2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold tracking-tight">
                <span className="mr-1.5 tabular-nums text-fg-3">{i + 1}</span>
                {title}
              </span>
              <span className="block text-[13px] leading-snug text-fg-2">{text}</span>
            </span>
          </li>
        ))}
      </ol>

      <PrimaryButton onClick={onNew} className="mt-5 lg:mt-7">
        <Plus size={20} strokeWidth={2.4} />
        Añadir asignatura
      </PrimaryButton>
      <Pressable
        onClick={onCalculator}
        className="mx-auto mt-2 flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-medium text-[var(--accent)]"
      >
        <Calculator size={17} />
        ¿No sabes tu límite? Calcúlalo
      </Pressable>
    </motion.section>
  )
}
