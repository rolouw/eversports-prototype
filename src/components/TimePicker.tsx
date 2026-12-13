import { useEffect, useRef, useState } from 'react'
import { Clock } from 'lucide-react'

type Props = {
  value: string // 'HH:MM'
  onChange: (v: string) => void
}

const pad = (n: number) => String(n).padStart(2, '0')
const hours = Array.from({ length: 24 }, (_, i) => pad(i))
const minutes = Array.from({ length: 60 }, (_, i) => pad(i))

// Styled like DatePicker. The field stays a real time input, so you can type "1930" or use the
// arrow keys; the popover offers an hour column and a minute column, like the browser's own picker.
export function TimePicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const cols = useRef<HTMLDivElement>(null)
  // Empty until chosen: nothing is highlighted, and the first pick fills in the other half.
  const [h, m] = value ? value.split(':') : ['', '']

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  // Open with the selected hour and minute at the top of each column (scrolls the columns only).
  useEffect(() => {
    if (!open) return
    cols.current?.querySelectorAll<HTMLElement>('[data-col]').forEach(col => {
      const sel = col.querySelector<HTMLElement>('[aria-selected="true"]')
      if (sel) col.scrollTop = sel.offsetTop - 4
    })
  }, [open])

  const col = (label: string, items: string[], current: string, pick: (v: string) => void) => (
    <div data-col role="listbox" aria-label={label} className="relative h-60 w-16 overflow-y-auto pr-1">
      {items.map(v => {
        const selected = v === current
        return (
          <button key={v} type="button" role="option" aria-selected={selected} onClick={() => pick(v)}
            className={`mb-0.5 grid h-9 w-full place-items-center rounded-lg text-sm tabular-nums transition
              ${selected ? 'bg-brand-600 font-semibold text-white' : 'text-ink hover:bg-brand-50'}`}>
            {v}
          </button>
        )
      })}
    </div>
  )

  return (
    <div ref={root} className="relative"
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false) } }}>
      <div onClick={() => setOpen(true)}
        className={`flex h-11 w-full cursor-text items-center gap-2 rounded-lg border bg-white px-3 text-base transition ${open ? 'border-brand-500 ring-1 ring-inset ring-brand-500' : 'border-line hover:border-ink-faint focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-inset focus-within:ring-brand-500'}`}>
        <button type="button" aria-label="Choose a time" aria-haspopup="listbox" aria-expanded={open}
          onClick={e => { e.stopPropagation(); e.preventDefault(); setOpen(!open) }}
          className="-ml-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-faint hover:bg-canvas">
          <Clock size={18} />
        </button>
        {/* Native input for typing; its own picker icon is hidden (index.css), ours opens instead. */}
        <input type="time" value={value} onChange={e => e.target.value && onChange(e.target.value)}
          className="time-field h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none" />
      </div>

      {open && (
        // preventDefault: the picker sits inside a <label>, which would otherwise forward clicks
        // on empty popover space to the field.
        <div ref={cols} onClick={e => e.preventDefault()}
          className="absolute left-0 top-full z-20 mt-2 rounded-xl bg-white p-3 shadow-xl">
          <div className="mb-2 flex gap-2 text-xs font-semibold text-ink-faint">
            <span className="w-16 text-center">Hour</span><span className="w-16 text-center">Minute</span>
          </div>
          <div className="flex gap-2">
            {col('Hour', hours, h, v => onChange(`${v}:${m || '00'}`))}
            {col('Minute', minutes, m, v => { onChange(`${h || '00'}:${v}`); setOpen(false) })}
          </div>
        </div>
      )}
    </div>
  )
}
