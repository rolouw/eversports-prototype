import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Trophy } from 'lucide-react'

// Dates are 'YYYY-MM-DD' strings throughout the prototype. Build them from local parts, not
// toISOString(), so the day never shifts with the time zone.
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return { y, m: m - 1, d } }
const todayIso = () => { const t = new Date(); return iso(t.getFullYear(), t.getMonth(), t.getDate()) }
export const formatDate = (s: string) =>
  new Date(s + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

type Props = {
  value: string
  onChange: (v: string) => void
  /** Earliest pickable date, 'YYYY-MM-DD'. */
  min?: string
  /** Latest pickable date, 'YYYY-MM-DD'. */
  max?: string
  /** Days to mark with a dot, e.g. days that already have court bookings. */
  marked?: string[]
  markedLabel?: string
  /** The tournament day, shown for reference when picking dates around it (registration). */
  event?: string
}

export function DatePicker({ value, onChange, min, max, marked = [], markedLabel, event }: Props) {
  const [open, setOpen] = useState(false)
  // Empty until chosen: the calendar then opens on the earliest pickable month (or this month).
  const anchor = () => parse(value || (min && min > todayIso() ? min : todayIso()))
  const [view, setView] = useState(() => { const p = anchor(); return { y: p.y, m: p.m } })
  const root = useRef<HTMLDivElement>(null)

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const toggle = () => {
    if (!open) { const p = anchor(); setView({ y: p.y, m: p.m }) } // reopen on the selected month
    setOpen(!open)
  }
  const shift = (n: number) => setView(v => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() } })
  const pick = (s: string) => { onChange(s); setOpen(false) }

  const lead = (new Date(view.y, view.m, 1).getDay() + 6) % 7 // Monday-first
  const days = new Date(view.y, view.m + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, k) => k + 1)]
  const today = todayIso()
  const monthLabel = new Date(view.y, view.m, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

  return (
    <div ref={root} className="relative"
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false) } }}>
      <button type="button" onClick={toggle} aria-haspopup="dialog" aria-expanded={open}
        className={`flex h-11 w-full items-center gap-2 rounded-lg border bg-white px-3 text-left text-base transition ${open ? 'border-brand-500 ring-1 ring-inset ring-brand-500' : 'border-line hover:border-ink-faint'}`}>
        <CalendarDays size={18} className="shrink-0 text-ink-faint" />
        {value ? <span className="truncate">{formatDate(value)}</span> : <span className="truncate text-ink-faint">Pick a date</span>}
      </button>

      {open && (
        // preventDefault: the picker sits inside a <label>, which would otherwise forward clicks
        // on empty popover space to the trigger button and close it.
        <div role="dialog" aria-label="Choose a date" onClick={e => e.preventDefault()}
          className="absolute left-0 top-full z-20 mt-2 w-[300px] rounded-xl bg-white p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft hover:bg-canvas"><ChevronLeft size={18} /></button>
            <span className="text-[15px] font-semibold">{monthLabel}</span>
            <button type="button" onClick={() => shift(1)} aria-label="Next month" className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft hover:bg-canvas"><ChevronRight size={18} /></button>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {weekdays.map(w => <span key={w} className="pb-1 text-xs font-semibold text-ink-faint">{w}</span>)}
            {cells.map((n, k) => {
              if (n === null) return <span key={`e${k}`} />
              const s = iso(view.y, view.m, n)
              const selected = s === value
              const disabled = (!!min && s < min) || (!!max && s > max)
              const isToday = s === today
              const dot = marked.includes(s)
              const isEvent = s === event
              return (
                <button key={s} type="button" disabled={disabled} onClick={() => pick(s)}
                  aria-pressed={selected} aria-label={formatDate(s) + (dot && markedLabel ? `, ${markedLabel}` : '') + (isEvent ? ', tournament day' : '')}
                  className={`relative mx-auto grid h-9 w-9 place-items-center rounded-xl text-sm tabular-nums transition
                    ${selected ? 'bg-brand-600 font-semibold text-white'
                      : isEvent ? `bg-brand-50 font-semibold text-brand-700 ${disabled ? 'cursor-not-allowed' : 'hover:bg-brand-100'}`
                      : disabled ? 'cursor-not-allowed text-ink-faint/50'
                      : isToday ? 'font-semibold text-brand-700 ring-1 ring-inset ring-brand-500 hover:bg-brand-50'
                      : 'text-ink hover:bg-brand-50'}`}>
                  {isEvent ? <span className="flex flex-col items-center leading-none"><Trophy size={11} strokeWidth={2.25} className="mb-0.5" aria-hidden />{n}</span> : n}
                  {dot && <span className={`absolute bottom-1 h-1 w-1 rounded-full ${selected ? 'bg-white' : 'bg-amber-500'}`} />}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[13px]">
            {event ? (
              // Names the date, and jumps to it when it falls in another month.
              <button type="button" onClick={() => { const p = parse(event); setView({ y: p.y, m: p.m }) }}
                title="Show in calendar" className="flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-600">
                <Trophy size={14} aria-hidden /> Tournament: {formatDate(event)}
              </button>
            ) : markedLabel && marked.length > 0
              ? <span className="flex items-center gap-1.5 text-ink-soft"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />{markedLabel}</span>
              : <span />}
            {(!min || today >= min) && (!max || today <= max) && (
              <button type="button" onClick={() => pick(today)} className="font-semibold text-brand-600 hover:text-brand-700">Today</button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
