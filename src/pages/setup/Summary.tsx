import { useState, type ReactNode } from 'react'
import { AlertTriangle, ChevronDown, Lightbulb } from 'lucide-react'
import type { Draft } from '../../lib/types'
import { estimate, conflicts } from '../../lib/feasibility'
import { formats } from '../../lib/formats'
import { venue } from '../../data/venue'
import { entrantUnit, entrants, sportName } from '../../lib/sports'
import { formatDate } from '../../components/DatePicker'

export const hm = (min: number) => {
  const h = Math.floor(min / 60), m = min % 60
  return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`
}

// One panel: the live "does it fit?" estimate and the summary of the draft.
// Key idea of the concept: admins see if the event fits their courts and hours
// while they set it up, not on the day. Layout follows the fit check mock-up in the deck.
// `decided` is the furthest wizard step whose choices count as made (1 Basics, 2 Courts,
// 3 Format, 5 Registration). Details from later steps stay hidden until then.
export function Summary({ d, decided }: { d: Draft; decided: number }) {
  // A blank start leaves fields empty: only show what has actually been chosen.
  const slot = !!(d.start && d.end)
  const format = decided >= 3 && !!d.format, courtsKnown = decided >= 2, priceKnown = decided >= 5 && d.price != null
  const e = estimate(d)
  const clash = conflicts(d, venue.bookings)
  const f = d.format ? formats[d.format] : null
  const courts = d.courtIds.length
  // "Padel court 2" reads as just "2" next to the Courts label; a court without a number keeps its name.
  const courtNumbers = venue.courts.filter(c => d.courtIds.includes(c.id)).map(c => c.name.match(/\d+$/)?.[0] ?? c.name).join(', ')
  const showCourts = courtsKnown && courts > 0
  const blocked = [...new Set(clash.map(c => c.courtId))].length
  const spare = e.available - e.minutes

  return (
    // Slightly darker than shadow-card, which disappears into the tinted lower half of the modal.
    <aside className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_14px_0_rgba(0,67,73,0.08)]">
      {d.image && <div className="px-4 pt-4"><img src={d.image} alt="" className="aspect-[16/7] w-full rounded-xl object-cover" /></div>}
      <div className="space-y-4 p-6">
        <div>
          {/* The tournament's name replaces the generic label once it is typed. */}
          <p className="truncate text-sm font-semibold text-ink-soft">{d.name.trim() ? `${d.name.trim()} summary` : (d.sport ? `${sportName(d.sport)} tournament summary` : 'Tournament summary')}</p>
          {/* Until there are courts and a format there is no end time to estimate: show the slot instead. */}
          {slot
            ? <p className="mt-2 text-[34px] font-bold leading-none tracking-tight tabular-nums">{format && courts > 0 ? `Ends ~${e.endsAt}` : `${d.start} to ${d.end}`}</p>
            : <p className="mt-2 text-xl font-bold leading-tight text-ink-faint">Pick a date and time</p>}
          {(d.date || (format && slot && courts > 0)) && (
            <p className="mt-2 text-sm text-ink-soft">
              {[d.date && formatDate(d.date), format && slot && courts > 0 && `${d.start} to ${d.end}`].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>

        {format && slot && courts > 0 && (
          <span className={`inline-flex rounded-full px-3 py-1 text-[13px] font-semibold ${e.fits ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'}`}>
            {e.fits ? (spare > 0 ? `Fits, ${hm(spare)} to spare` : 'Fits exactly') : `Runs ${hm(-spare)} over your slot`}
          </span>
        )}

        {courtsKnown && blocked > 0 && (
          <Expander tone="warn" icon={<AlertTriangle size={16} />} title={`${blocked} court${blocked === 1 ? '' : 's'} unavailable`}>
            {clash.map(c => (
              <li key={c.label + c.courtId + c.start}>
                <b className="font-semibold">{venue.courts.find(x => x.id === c.courtId)?.name}</b>, {c.start} to {c.end}: {c.label.toLowerCase()}
              </li>
            ))}
            <li className="pt-1">Pick another court on the Courts step, or move the booking.</li>
          </Expander>
        )}

        {/* No empty list: it would leave a gap at the bottom of the panel. */}
        {(showCourts || (format && f) || priceKnown) && (
          <dl className="text-[15px]">
            {showCourts && <Row k={courts === 1 ? 'Court' : 'Courts'} v={courtNumbers} />}
            {format && f && <>
              <Row k="Format" v={`${f.name} · ${d.play}`} />
              <Row k="Size" v={`${entrants(d)} ${entrantUnit(d)}`} />
              {courts > 0 && <Row k="Matches" v={String(e.matches)} />}
              {courts > 0 && <Row k="Play time" v={hm(e.minutes)} />}
            </>}
            {priceKnown && <Row k="Entry fee" v={`€${d.price}${d.memberPrice != null ? ` · members €${d.memberPrice}` : ''}`} />}
          </dl>
        )}

        {/* Nice to know, so it sits last. Warnings stay above the details. */}
        {format && slot && e.notes.length > 0 && (
          <Expander tone="info" icon={<Lightbulb size={16} />} title={`${e.notes.length} tip${e.notes.length === 1 ? '' : 's'}`}>
            {e.notes.map(n => <li key={n}>{n}</li>)}
          </Expander>
        )}
      </div>
    </aside>
  )
}

// Collapsed by default: a one-line headline with a chevron, details on demand.
function Expander({ tone, icon, title, children }: { tone: 'warn' | 'info'; icon: ReactNode; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const c = tone === 'warn' ? 'bg-amber-50 text-amber-900' : 'bg-info-50 text-info-700'
  return (
    <div className={`rounded-xl ${c}`}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold">
        {icon}<span className="flex-1">{title}</span>
        <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <ul className="space-y-1.5 px-4 pb-3 pl-10 text-[13px] leading-snug">{children}</ul>}
    </div>
  )
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-4 border-t border-line py-2.5 first:border-t-0 first:pt-1">
    <dt className="text-ink-soft">{k}</dt><dd className="text-right font-medium">{v}</dd>
  </div>
)
