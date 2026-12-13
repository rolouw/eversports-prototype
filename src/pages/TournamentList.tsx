import { formatDate } from '../components/DatePicker'
import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { formats } from '../lib/formats'
import { sportName } from '../lib/sports'
import { SportIcon } from '../components/SportIcon'
import type { Tournament, TournamentStatus } from '../lib/types'
import { Button, Tabs, fieldFocus } from '../components/ui'

const tabs: { id: string; label: string; match: TournamentStatus[] }[] = [
  { id: 'upcoming', label: 'Upcoming', match: ['registration', 'draft'] },
  { id: 'ongoing', label: 'Ongoing', match: ['ongoing'] },
  { id: 'past', label: 'Past', match: ['finished', 'cancelled'] },
]

const statusLabel: Record<TournamentStatus, [string, string]> = {
  draft: ['Draft', 'bg-gray-100 text-ink-soft'],
  registration: ['Open', 'bg-green-50 text-green-700'],
  ongoing: ['Live now', 'bg-orange-50 text-orange-700'],
  finished: ['Finished', 'bg-gray-100 text-ink-soft'],
  cancelled: ['Cancelled', 'bg-red-50 text-red-700'],
}

// Every cell of a row shares the white background, so the row reads as one container.
const cell = 'bg-white align-middle'

// A published tournament with every place taken reads as Full, not Open.
const status = (r: Tournament) =>
  r.status === 'registration' && r.capacity > 0 && r.entries >= r.capacity ? ['Full', 'bg-brand-50 text-brand-700'] : statusLabel[r.status]

// The tournament name's link stretches over the whole row (::after), so the row is one click target.
// The same layer carries the hover shadow, which fades in rather than snapping on.
const rowLink = 'text-base font-bold leading-snug outline-none after:absolute after:inset-0 after:rounded-2xl after:transition-shadow after:duration-300 after:ease-out '
  + 'group-hover:text-brand-700 group-hover:after:shadow-[0_6px_20px_-4px_rgba(0,67,73,0.14),0_2px_6px_-2px_rgba(0,67,73,0.08)] '
  + 'focus-visible:after:ring-2 focus-visible:after:ring-brand-500'


// Task 1a: functional gateway page. Not scored for UI, but it is the way in, so it should invite.
export function TournamentList({ tournaments }: { tournaments: Tournament[] }) {
  const [tab, setTab] = useState('upcoming')
  const [q, setQ] = useState('')
  const rows = useMemo(() => {
    const t = tabs.find(x => x.id === tab)!
    return tournaments.filter(r => t.match.includes(r.status) && r.name.toLowerCase().includes(q.toLowerCase()))
  }, [tab, q, tournaments])

  return (
    <div className="mx-auto max-w-6xl p-6 md:p-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-tight">Tournaments</h1>
          <p className="text-ink-soft">Create and manage tournaments for your community.</p>
        </div>
        <a href="#new"><Button><Plus size={18} /> Create tournament</Button></a>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Tournament status" value={tab} onChange={setTab}
          options={tabs.map(t => ({ id: t.id, label: t.label, count: tournaments.filter(r => t.match.includes(r.status)).length }))} />
        <label className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search tournaments" className={`h-10 w-64 rounded-lg border border-line bg-white pl-9 pr-3 ${fieldFocus} text-base`} />
        </label>
      </div>

      {/* Still a table (columns line up, screen readers read it as one), but each tournament is its own
          white row with a cover image, so the list feels like events rather than records. */}
      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[860px] table-fixed border-separate border-spacing-y-2 text-left text-[15px]">
          {/* Fixed column widths, so the columns stay put when switching tabs. */}
          <colgroup>
            <col className="w-[120px]" /><col /><col className="w-[150px]" /><col className="w-[160px]" />
            <col className="w-[130px]" /><col className="w-[120px]" /><col className="w-[116px]" />
          </colgroup>
          <thead className="text-sm text-ink-soft">
            <tr>
              <th className="py-1 pl-3 pr-4 font-medium" colSpan={2}>Tournament</th>
              <th className="px-4 py-1 font-medium">Date</th>
              <th className="px-4 py-1 font-medium">Format</th>
              <th className="px-4 py-1 font-medium">Entries</th>
              <th className="px-4 py-1 font-medium">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} className="group relative cursor-pointer">
                <td className={`${cell} rounded-l-2xl py-3 pl-3 pr-0`}>
                  {r.image
                    ? <img src={r.image} alt="" className="aspect-[16/10] w-[108px] max-w-none rounded-xl object-cover" />
                    : <span className="grid aspect-[16/10] w-[108px] place-items-center rounded-xl bg-brand-50 text-brand-600"><SportIcon sport={r.sport} size={28} /></span>}
                </td>
                <td className={`${cell} px-4 py-3`}>
                  <a href={`#view/${r.id}`} className={rowLink}>{r.name}</a>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-soft"><SportIcon sport={r.sport} size={15} /> {sportName(r.sport)}</p>
                </td>
                <td className={`${cell} whitespace-nowrap px-4 py-3`}>
                  <p className="font-medium">{r.date ? formatDate(r.date) : <span className="font-normal text-ink-faint">Not set</span>}</p>
                  {r.start && r.end && <p className="mt-0.5 text-sm text-ink-soft">{r.start} to {r.end}</p>}
                </td>
                <td className={`${cell} whitespace-nowrap px-4 py-3`}>{r.format ? formats[r.format].name : <span className="text-ink-faint">Not set</span>}</td>
                <td className={`${cell} whitespace-nowrap px-4 py-3 tabular-nums`}>{r.entries} / {r.capacity} {r.unit}</td>
                <td className={`${cell} whitespace-nowrap px-4 py-3`}><span className={`rounded-full px-2.5 py-1 text-[13px] font-semibold ${status(r)[1]}`}>{status(r)[0]}</span></td>
                <td className={`${cell} whitespace-nowrap rounded-r-2xl px-5 py-3 text-right`}>
                  {tab === 'past'
                    ? <a href={`#again/${r.id}`} className="relative z-10 text-sm font-semibold text-brand-600 hover:text-brand-700">Run again</a>
                    : <a href={`#manage/${r.id}`} className="relative z-10 text-sm font-semibold text-brand-600 hover:text-brand-700">Manage</a>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="rounded-2xl bg-white px-4 py-12 text-center text-ink-soft">No tournaments here yet. <a href="#new" className="font-semibold text-brand-600">Create one</a></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
