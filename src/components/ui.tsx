import { ChevronDown } from 'lucide-react'
import type { ReactNode, InputHTMLAttributes, SelectHTMLAttributes } from 'react'

export const Button = ({ variant = 'primary', className = '', ...p }: { variant?: 'primary' | 'secondary' | 'ghost' } & React.ComponentProps<'button'>) => (
  <button {...p} className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-semibold transition disabled:opacity-40 ${
    variant === 'primary' ? 'bg-brand-600 text-white hover:bg-brand-700'
    : variant === 'secondary' ? 'border border-line bg-white text-ink hover:bg-canvas'
    : 'text-ink-soft hover:bg-canvas'} ${className}`} />
)

export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-[13px] text-ink-soft">{hint}</span>}
  </label>
)

// One hover and focus look for every field, matching the date field. Hover darkens the border;
// focus is 1px border + 1px inset ring = a single 2px Brand Primary outline (focus wins over hover).
export const fieldFocus = 'outline-none transition hover:border-ink-faint focus:border-brand-500 focus:ring-1 focus:ring-inset focus:ring-brand-500'
const inputCls = `h-11 w-full rounded-lg border border-line bg-white px-3 text-base ${fieldFocus}`
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`${inputCls} ${p.className ?? ''}`} />
// Money field: the currency sits inside the field, in front of the number.
export const MoneyInput = (p: InputHTMLAttributes<HTMLInputElement>) => (
  <div className="relative">
    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base text-ink-soft">€</span>
    <Input type="number" inputMode="decimal" min={0} {...p} className={`pl-8 ${p.className ?? ''}`} />
  </div>
)
// Native arrow hidden (its position varies by browser); ours sits 16px from the right edge.
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => (
  <span className="relative block">
    <select {...p} className={`${inputCls} cursor-pointer appearance-none pr-11 ${p.className ?? ''}`} />
    <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft" />
  </span>
)

// `labelFirst`: text left, switch right. Keeps the switch in place when a right-aligned label changes length.
export const Toggle = ({ checked, onChange, label, labelFirst = false }: { checked: boolean; onChange: (v: boolean) => void; label: string; labelFirst?: boolean }) => (
  <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`flex items-center gap-3 py-1 text-[15px] ${labelFirst ? 'flex-row-reverse' : ''}`}>
    <span className={`relative h-6 w-10 rounded-full transition ${checked ? 'bg-brand-600' : 'bg-line'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? 'left-[18px]' : 'left-0.5'}`} />
    </span>
    {label}
  </button>
)

export const Stepper = ({ value, onChange, min, max, step = 1, disabled = false }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; disabled?: boolean }) => (
  <div aria-disabled={disabled || undefined}
    className={`inline-flex h-11 items-center rounded-lg border transition ${disabled ? 'border-line bg-canvas text-ink-faint' : 'border-line bg-white hover:border-ink-faint'}`}>
    <button type="button" className="h-full w-11 text-lg disabled:opacity-30" disabled={disabled || value <= min} onClick={() => onChange(Math.max(min, value - step))}>−</button>
    <span className="w-12 text-center font-semibold tabular-nums">{value}</span>
    <button type="button" className="h-full w-11 text-lg disabled:opacity-30" disabled={disabled || value >= max} onClick={() => onChange(Math.min(max, value + step))}>+</button>
  </div>
)

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-xl border border-line bg-white p-5 ${className}`}>{children}</div>
)

// Segmented tabs in the Eversports style: soft brand-tint track, solid Brand Primary pill for the active tab.
export function Tabs<T extends string>({ options, value, onChange, label, className = '' }: {
  options: { id: T; label: ReactNode; count?: number }[]
  value: T
  onChange: (v: T) => void
  label: string
  className?: string
}) {
  return (
    <div role="tablist" aria-label={label} className={`inline-flex gap-1 rounded-xl bg-brand-50 p-1 ${className}`}>
      {options.map(o => {
        const on = o.id === value
        return (
          <button key={o.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(o.id)}
            className={`h-9 rounded-lg px-4 text-[15px] font-medium transition ${on ? 'bg-brand-600 text-white shadow-sm' : 'text-brand-700 hover:bg-white/70'}`}>
            {o.label}
            {o.count != null && <span className={`ml-1.5 tabular-nums ${on ? 'text-white/75' : 'text-brand-700/60'}`}>{o.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
