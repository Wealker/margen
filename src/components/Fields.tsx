import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { fmt2, parseNum } from '../lib/format'
import { Pressable } from './Pressable'

const toStr = (n: number) => fmt2(n).replace(/\s/g, '').replace(/\./g, '')

/**
 * Campo numérico grande con botones − / +. Acepta coma o punto decimal y
 * mantiene el texto mientras se escribe para no interrumpir al usuario.
 */
export function NumberStepper({
  value, onChange, step = 1, min = 0, max = 9999, unit = 'h', label, autoFocus, size = 'lg', id,
}: {
  value: number
  onChange: (n: number) => void
  step?: number
  min?: number
  max?: number
  unit?: string
  label?: string
  autoFocus?: boolean
  size?: 'lg' | 'md'
  id?: string
}) {
  const [text, setText] = useState(toStr(value))
  const focused = useRef(false)
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!focused.current) setText(toStr(value))
  }, [value])

  useEffect(() => {
    if (autoFocus) {
      const t = setTimeout(() => {
        ref.current?.focus()
        ref.current?.select()
      }, 380)
      return () => clearTimeout(t)
    }
  }, [autoFocus])

  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n * 100) / 100))
  const bump = (d: number) => {
    const n = clamp(value + d)
    onChange(n)
    setText(toStr(n))
  }

  const big = size === 'lg'
  return (
    <div className="box flex items-center gap-2 p-2">
      <Pressable
        aria-label={`Restar ${step}`}
        onClick={() => bump(-step)}
        disabled={value <= min}
        scale={0.86}
        className={`grid shrink-0 place-items-center rounded-full bg-[var(--fill)] text-fg disabled:opacity-30 ${big ? 'size-12' : 'size-10'}`}
      >
        <Minus size={20} strokeWidth={2.4} />
      </Pressable>
      <label className="flex min-w-0 flex-1 flex-col items-center">
        <span className="flex items-baseline justify-center gap-1">
          <input
            ref={ref}
            id={id}
            inputMode="decimal"
            enterKeyHint="done"
            value={text}
            aria-label={label}
            onFocus={() => (focused.current = true)}
            onBlur={() => {
              focused.current = false
              setText(toStr(value))
            }}
            onChange={(e) => {
              const v = e.target.value.replace(/[^\d.,]/g, '')
              setText(v)
              const n = parseNum(v)
              if (n !== null) onChange(clamp(n))
            }}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            className={`num w-full min-w-0 bg-transparent text-center font-semibold tracking-[-0.03em] outline-none ${big ? 'text-[40px] leading-[1.1]' : 'text-[26px]'}`}
            style={{ width: `${Math.max(1, text.length) + 0.15}ch` }}
          />
          {unit && <span className={`font-semibold text-fg-2 ${big ? 'text-[20px]' : 'text-[16px]'}`}>{unit}</span>}
        </span>
        {label && <span className="text-[12px] font-medium text-fg-2">{label}</span>}
      </label>
      <Pressable
        aria-label={`Sumar ${step}`}
        onClick={() => bump(step)}
        disabled={value >= max}
        scale={0.86}
        className={`grid shrink-0 place-items-center rounded-full bg-[var(--fill)] text-fg disabled:opacity-30 ${big ? 'size-12' : 'size-10'}`}
      >
        <Plus size={20} strokeWidth={2.4} />
      </Pressable>
    </div>
  )
}

export function TextField(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`box h-[52px] w-full px-4 text-[17px] font-medium tracking-tight outline-none placeholder:text-[var(--fg-3)] focus:shadow-[0_0_0_2px_var(--accent)] ${props.className ?? ''}`}
    />
  )
}

export function Chip({ active, children, onClick, className = '' }: { active?: boolean; children: React.ReactNode; onClick: () => void; className?: string }) {
  return (
    <Pressable
      onClick={onClick}
      scale={0.92}
      aria-pressed={active}
      className={`h-9 rounded-full px-3.5 text-[14px] font-semibold tracking-tight transition-colors ${className}`}
      style={
        active
          ? { background: 'var(--accent)', color: 'white', boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .4), 0 6px 14px -8px var(--accent)' }
          : { background: 'var(--fill)', color: 'var(--fg)' }
      }
    >
      {children}
    </Pressable>
  )
}

export function PrimaryButton({ children, onClick, disabled, tone = 'accent', className = '' }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; tone?: 'accent' | 'danger'; className?: string }) {
  const c = tone === 'danger' ? 'var(--risk-danger)' : 'var(--accent)'
  return (
    <Pressable
      onClick={onClick}
      disabled={disabled}
      scale={0.97}
      className={`flex h-[54px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold tracking-tight text-white transition-opacity disabled:opacity-40 ${className}`}
      style={{
        background: `linear-gradient(180deg, color-mix(in srgb, ${c} 66%, white), ${c})`,
        boxShadow: `inset 0 1px 0 rgb(255 255 255 / .45), inset 0 -6px 12px -6px rgb(0 0 0 / .25), 0 14px 30px -14px ${c}`,
      }}
    >
      {children}
    </Pressable>
  )
}
