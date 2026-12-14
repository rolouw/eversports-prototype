import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, EyeOff, History, Link2, Pencil, Share2, Shuffle, UserPlus, Users, X } from 'lucide-react'
import { FacebookIcon, InstagramIcon } from '../components/SocialIcons'
import type { Draft, Tournament } from '../lib/types'
import { formats } from '../lib/formats'
import { sportName } from '../lib/sports'
import { formatDate } from '../components/DatePicker'
import { SportIcon } from '../components/SportIcon'
import { Button, Input, Select, Tabs } from '../components/ui'
import { venue } from '../data/venue'
import { draw, entryName, signUps, type Draw, type Entry } from '../lib/draw'

// Opened from the Tournaments list. Who has signed up, and a preliminary draw built from those
// sign-ups, so the manager sees how the day will look before registration even closes.
// Sign-ups are sample data (lib/draw.ts); everything else comes from the tournament.

const today = new Date().toLocaleDateString('sv')

export function TournamentDetail({ t, draft, added, onAdd }: { t: Tournament; draft?: Draft; added: Entry[]; onAdd: (e: Entry) => void }) {
  const [tab, setTab] = useState<'players' | 'draw'>('players')
  const [shuffleNo, setShuffleNo] = useState(0)
  const [adding, setAdding] = useState(false)
  const generated = useMemo(() => signUps(t), [t])
  const entries = useMemo(() => [...generated.entries, ...added], [generated, added])
  const waitlist = generated.waitlist
  const count = entries.length
  const hidden = t.visibility === 'internal'
  const past = t.status === 'finished' || t.status === 'cancelled'
  // Hidden ones are filled by hand: the manager adds players while there is room and it has not started.
  const canAdd = hidden && t.status === 'registration' && count < t.capacity
  const d = useMemo(() => draw(t, entries, shuffleNo, draft?.groupSize, draft?.advancePerGroup), [t, entries, shuffleNo, draft])

  const full = count >= t.capacity
  const regClosed = !!t.regCloses && t.regCloses < today
  const perEntry = t.unit === 'pairs' ? 2 : 1
  const status =
    t.status === 'draft' ? ['Draft', 'bg-gray-100 text-ink-soft']
    : t.status === 'ongoing' ? ['Live now', 'bg-orange-50 text-orange-700']
    : t.status === 'finished' ? ['Finished', 'bg-gray-100 text-ink-soft']
    : t.status === 'cancelled' ? ['Cancelled', 'bg-red-50 text-red-700']
    : full ? ['Full', 'bg-brand-50 text-brand-700'] : ['Open', 'bg-green-50 text-green-700']
  const regNotYet = !!t.regOpens && t.regOpens > today
  const reg =
    !t.regCloses ? ['Not set', '']
    : t.status === 'draft' ? ['Not published', `Opens ${formatDate(t.regOpens ?? t.regCloses)} once published`]
    : regClosed ? ['Closed', `Closed ${formatDate(t.regCloses)}`]
    : regNotYet ? ['Opens soon', `Opens ${formatDate(t.regOpens!)}`]
    : ['Open', `Closes ${formatDate(t.regCloses)}`]
  // What the draw is at this point in the tournament's life.
  const drawState =
    t.status === 'ongoing' ? 'Live: this is the draw being played.'
    : t.status === 'finished' ? 'Final draw.'
    : regClosed ? 'Registration has closed. Check the draw, then publish it to players.'
    : `Preliminary: it updates as players sign up and is final once registration closes${t.regCloses ? ` on ${formatDate(t.regCloses)}` : ''}.`

  return (
    <div className="mx-auto max-w-6xl p-6 md:p-10">
      <a href="#tournaments" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700">
        <ArrowLeft size={16} /> Tournaments
      </a>

      <header className="flex flex-wrap items-start gap-6 rounded-3xl bg-white p-5 shadow-card">
        {t.image
          ? <img src={t.image} alt="" className="aspect-[16/10] w-48 rounded-2xl object-cover" />
          : <span className="grid aspect-[16/10] w-48 place-items-center rounded-2xl bg-brand-50 text-brand-600"><SportIcon sport={t.sport} size={40} /></span>}
        <div className="min-w-0 flex-1">
          <span className={`rounded-full px-2.5 py-1 text-[13px] font-semibold ${status[1]}`}>{status[0]}</span>
          <h1 className="mt-2 text-[32px] font-bold leading-tight">{t.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-ink-soft">
            <SportIcon sport={t.sport} size={16} /> {sportName(t.sport)}
            {t.format && <> · {formats[t.format].name}</>}
            {t.date && <> · {formatDate(t.date)}</>}
            {t.start && t.end && <> · {t.start} to {t.end}</>}
          </p>
        </div>
        <div className="flex gap-2">
          {/* Only something players can sign up for is worth sharing: not drafts, hidden or past ones. */}
          {!hidden && (t.status === 'registration' || t.status === 'ongoing') && <ShareMenu />}
          {/* Past ones are not edited: they are run again, which opens the setup with everything copied. */}
          {past
            ? <a href={`#again/${t.id}`} className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-semibold hover:bg-canvas">
                <History size={16} /> Run again
              </a>
            : <a href={`#manage/${t.id}`} className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-semibold hover:bg-canvas">
                <Pencil size={16} /> Edit setup
              </a>}
        </div>
      </header>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Places filled" value={`${count} of ${t.capacity}`} sub={full ? 'Full' : `${t.capacity - count} ${t.unit} to go`} bar={count / t.capacity} />
        <Stat label="Waitlist" value={String(waitlist.length)} sub={waitlist.length ? `${t.unit} waiting for a place` : 'Nobody waiting'} />
        <Stat label="Entry fees collected" value={`€${(count - added.length) * perEntry * t.price}`} sub={added.length ? `€${t.price} per player online. Players you add pay at the club.` : `€${t.price} per player, paid online`} />
        <Stat label="Registration" value={reg[0]} sub={reg[1]} />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Tournament details" value={tab} onChange={setTab}
          options={[{ id: 'players', label: 'Players', count }, { id: 'draw', label: 'Draw' }]} />
        {tab === 'players' && canAdd && <Button onClick={() => setAdding(true)}><UserPlus size={18} /> Add {t.unit === 'pairs' ? 'pair' : 'player'}</Button>}
        {tab === 'draw' && d.kind !== 'empty' && t.status !== 'finished' && t.status !== 'ongoing' && (
          <button type="button" onClick={() => setShuffleNo(n => n + 1)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-canvas">
            <Shuffle size={16} /> Reshuffle
          </button>
        )}
      </div>

      <div className="mt-4">
        {tab === 'players'
          ? <>
              {hidden && t.status !== 'draft' && (
                <p className="mb-3 flex items-center gap-2 text-sm text-ink-soft"><EyeOff size={16} /> Hidden from the app and widget. Players only join when you add them.</p>
              )}
              <Players t={t} entries={entries} waitlist={waitlist} canAdd={canAdd} onAddClick={() => setAdding(true)} />
            </>
          : <>
              <p className="mb-4 text-sm text-ink-soft">{drawState}</p>
              <DrawView d={d} t={t} />
            </>}
      </div>
      {adding && <AddPlayer t={t} taken={entries.flatMap(e => e.names)} onClose={() => setAdding(false)} onAdd={e => { onAdd(e); setAdding(false) }} />}
    </div>
  )
}

// Manual entry for hidden tournaments. Names only: in the live product this would search the venue's customers.
function AddPlayer({ t, taken, onClose, onAdd }: { t: Tournament; taken: string[]; onClose: () => void; onAdd: (e: Entry) => void }) {
  const pairs = t.unit === 'pairs'
  const [names, setNames] = useState(pairs ? ['', ''] : [''])
  const [level, setLevel] = useState(venue.levels[1] ?? venue.levels[0])
  const [member, setMember] = useState(true)
  const clean = names.map(n => n.trim())
  const dupe = clean.find((n, k) => n && (taken.some(x => x.toLowerCase() === n.toLowerCase()) || clean.findIndex(m => m.toLowerCase() === n.toLowerCase()) !== k))
  const ready = clean.every(Boolean) && !dupe
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!ready) return
    onAdd({ id: `m${Date.now()}`, names: clean, level, member, signedUp: today })
  }
  return (
    <div className="modal-overlay-in fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <form role="dialog" aria-modal="true" aria-labelledby="add-title" onSubmit={submit}
        className="modal-in relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-canvas"><X size={18} /></button>
        <h2 id="add-title" className="text-xl font-bold">Add {pairs ? 'a pair' : 'a player'}</h2>
        <p className="mt-1 text-sm text-ink-soft">They get a confirmation email with the tournament details.</p>
        <div className="mt-5 space-y-4">
          {names.map((n, k) => (
            <label key={k} className="block">
              <span className="mb-1.5 block text-sm font-semibold">{pairs ? `Player ${k + 1}` : 'Name'}</span>
              <Input autoFocus={k === 0} value={n} placeholder="First and last name"
                onChange={e => setNames(xs => xs.map((x, j) => j === k ? e.target.value : x))} />
            </label>
          ))}
          {dupe && <p role="alert" className="text-sm text-red-700">{dupe} is already in this tournament.</p>}
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Level</span>
            <Select value={level} onChange={e => setLevel(e.target.value)}>{venue.levels.map(l => <option key={l}>{l}</option>)}</Select>
          </label>
          <label className="flex w-fit cursor-pointer items-center gap-3">
            <input type="checkbox" checked={member} onChange={e => setMember(e.target.checked)} className="h-5 w-5 cursor-pointer accent-brand-600" />
            {pairs ? 'Both are club members' : 'Club member'}
          </label>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!ready}>Add {pairs ? 'pair' : 'player'}</Button>
        </div>
      </form>
    </div>
  )
}

// Share menu: Instagram, Facebook, copy link. Not built in the prototype; each option says what it would do.
function ShareMenu() {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('mousedown', onDown); addEventListener('keydown', onKey)
    return () => { removeEventListener('mousedown', onDown); removeEventListener('keydown', onKey) }
  }, [open])
  useEffect(() => {
    if (!note) return
    const id = setTimeout(() => setNote(''), 3500)
    return () => clearTimeout(id)
  }, [note])
  const post = (where: string) => `In the live product, this opens ${where} with a post ready to go: cover image, name, date and a sign-up link.`
  const pick = (msg: string) => { setNote(msg); setOpen(false) }
  const options = [
    { label: 'Instagram', icon: <InstagramIcon size={18} />, run: () => pick(post('Instagram')) },
    { label: 'Facebook', icon: <FacebookIcon size={18} />, run: () => pick(post('Facebook')) },
    { label: 'Copy link', icon: <Link2 size={18} />, run: () => {
      navigator.clipboard?.writeText(location.href.split('#')[0]).catch(() => {})
      pick('Link copied. In the live product, this is the sign-up page for players.')
    } },
  ]
  return (
    <div ref={box} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)}
        className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-semibold hover:bg-canvas">
        <Share2 size={16} /> Share
      </button>
      {open && (
        <div role="menu" className="format-in absolute right-0 top-full z-20 mt-2 w-56 rounded-xl border border-line bg-white p-1.5 shadow-[0_8px_24px_-6px_rgba(0,67,73,0.18)]">
          {options.map(o => (
            <button key={o.label} type="button" role="menuitem" onClick={o.run}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] font-medium hover:bg-canvas">
              {o.icon}{o.label}
            </button>
          ))}
        </div>
      )}
      {note && <div role="status" className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-xl bg-ink px-4 py-3 text-[15px] text-white shadow-xl">{note}</div>}
    </div>
  )
}

const Stat = ({ label, value, sub, bar }: { label: string; value: string; sub: string; bar?: number }) => (
  <div className="rounded-2xl bg-white p-4 shadow-card">
    <p className="text-sm text-ink-soft">{label}</p>
    <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
    {bar != null && <div className="mt-2 h-1.5 rounded-full bg-brand-50"><div className="h-full rounded-full bg-brand-600" style={{ width: `${Math.min(100, bar * 100)}%` }} /></div>}
    {sub && <p className="mt-1.5 text-[13px] text-ink-soft">{sub}</p>}
  </div>
)

const Empty = ({ children }: { children: ReactNode }) => (
  <div className="rounded-2xl bg-white px-6 py-12 text-center text-ink-soft"><Users className="mx-auto mb-2 text-ink-faint" />{children}</div>
)

// Soft avatar colours from the brand palette and its neighbours, picked by name so they stay put.
const avatarColours = ['bg-brand-100 text-brand-700', 'bg-info-50 text-info-700', 'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800', 'bg-violet-100 text-violet-800', 'bg-lime-100 text-lime-800']
const colourFor = (name: string) => avatarColours[[...name].reduce((h, c) => h + c.charCodeAt(0), 0) % avatarColours.length]
const initials = (name: string) => name.split(' ').map(w => w[0]).join('').slice(0, 2)

// Name and avatar link to the player's Eversports profile. Not built in the prototype: a click says so.
function Profile({ name, onOpen }: { name: string; onOpen: (name: string) => void }) {
  return (
    <a href="#" onClick={ev => { ev.preventDefault(); onOpen(name) }}
      className="group/p inline-flex items-center gap-2.5 rounded-full font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
      <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-semibold ring-2 ring-white transition group-hover/p:ring-brand-100 ${colourFor(name)}`}>{initials(name)}</span>
      <span className="group-hover/p:text-brand-700 group-hover/p:underline">{name}</span>
    </a>
  )
}

function Players({ t, entries, waitlist, canAdd, onAddClick }: { t: Tournament; entries: Entry[]; waitlist: Entry[]; canAdd: boolean; onAddClick: () => void }) {
  const [note, setNote] = useState('')
  useEffect(() => {
    if (!note) return
    const id = setTimeout(() => setNote(''), 3500)
    return () => clearTimeout(id)
  }, [note])
  const onProfile = (name: string) => setNote(`In the live product, this opens ${name}'s Eversports profile.`)
  if (entries.length === 0) return (
    <Empty>
      {t.status === 'draft' ? 'Publish the tournament to start taking sign-ups.'
        : canAdd ? <>No players yet. <button type="button" onClick={onAddClick} className="font-semibold text-brand-600 hover:text-brand-700">Add the first {t.unit === 'pairs' ? 'pair' : 'player'}</button></>
        : 'No sign-ups yet.'}
    </Empty>
  )
  const pairs = t.unit === 'pairs'
  const table = (rows: Entry[], waiting = false) => (
    <table className="w-full border-separate border-spacing-y-1.5 text-left text-[15px]">
      <thead className="text-sm text-ink-soft">
        <tr><th className="w-12 py-1 pl-4 font-medium">#</th><th className="py-1 font-medium">{pairs ? 'Pair' : 'Player'}</th>
          <th className="py-1 font-medium">Level</th><th className="py-1 font-medium">Member</th><th className="py-1 pr-4 font-medium">{waiting ? 'Joined waitlist' : 'Signed up'}</th></tr>
      </thead>
      <tbody>
        {rows.map((e, k) => (
          <tr key={e.id}>
            <td className="rounded-l-xl bg-white py-3 pl-4 tabular-nums text-ink-soft">{k + 1}</td>
            <td className="bg-white py-2.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {e.names.map(n => <Profile key={n} name={n} onOpen={onProfile} />)}
              </div>
            </td>
            <td className="bg-white py-3">{e.level}</td>
            <td className="bg-white py-3">{e.member ? 'Yes' : <span className="text-ink-faint">No</span>}</td>
            <td className="rounded-r-xl bg-white py-3 pr-4 text-ink-soft">{formatDate(e.signedUp)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
  return (
    <div className="overflow-x-auto">
      {table(entries)}
      {note && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-xl bg-ink px-4 py-3 text-[15px] text-white shadow-xl">{note}</div>
      )}
      {waitlist.length > 0 && <>
        <h2 className="mb-1 mt-8 text-lg font-bold">Waitlist</h2>
        <p className="mb-2 text-sm text-ink-soft">If a place opens up, the first on the list gets it and is charged then.</p>
        {table(waitlist, true)}
      </>}
    </div>
  )
}

const card = 'rounded-2xl bg-white p-4'
const Lvl = ({ e }: { e: Entry }) => <span className="ml-1 text-[13px] text-ink-faint">{e.level}</span>

function DrawView({ d, t }: { d: Draw; t: Tournament }) {
  if (d.kind === 'empty') return <Empty>The draw appears here once at least 4 {t.unit} have signed up.</Empty>

  if (d.kind === 'rounds') return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold">Round 1</h2>
        <p className="text-sm text-ink-soft">
          {t.format === 'mexicano'
            ? 'Round 1 is drawn. From round 2, players are matched by their score.'
            : 'Partners and opponents change every round. The next rounds follow the same schedule.'}
        </p>
      </div>
      {d.waves.map((w, k) => (
        <div key={k}>
          {d.waves.length > 1 && <p className="mb-2 text-sm font-semibold text-ink-soft">{k === 0 ? 'First on court' : `Then (wave ${k + 1})`}</p>}
          <div className="grid gap-3 md:grid-cols-2">
            {w.map(m => (
              <div key={m.court + k} className={card}>
                <p className="mb-2 text-sm font-semibold text-brand-700">{m.court}</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-0.5">{m.a.map(e => <p key={e.id}>{entryName(e)}</p>)}</div>
                  <span className="text-sm font-semibold text-ink-faint">vs</span>
                  <div className="flex-1 space-y-0.5 text-right">{m.b.map(e => <p key={e.id}>{entryName(e)}</p>)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {d.resting.length > 0 && <p className="text-sm text-ink-soft">Sitting out round 1: {d.resting.map(entryName).join(', ')}</p>}
    </div>
  )

  if (d.kind === 'groups') return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-bold">Groups</h2>
        <p className="mb-3 text-sm text-ink-soft">Seeded by level, so every group gets a similar mix.</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {d.groups.map(g => (
            <div key={g.name} className={card}>
              <p className="mb-2 font-bold">{g.name}</p>
              <ol className="space-y-1.5 text-[15px]">{g.entries.map(e => <li key={e.id}>{entryName(e)}<Lvl e={e} /></li>)}</ol>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h2 className="text-lg font-bold">Knockout</h2>
        <p className="mb-3 text-sm text-ink-soft">Filled in as the groups finish.</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {d.knockout.map(([a, b], k) => (
            <div key={k} className={`${card} text-[15px]`}>
              <p className="mb-1 text-[13px] font-semibold text-ink-faint">Quarter-final {k + 1}</p>
              <p>{a}</p><p className="text-sm text-ink-faint">vs</p><p>{b}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div>
      <h2 className="text-lg font-bold">Round 1</h2>
      <p className="mb-3 text-sm text-ink-soft">Seeded by level: the strongest {t.unit} meet later. A bye goes straight to round 2.</p>
      <div className="grid gap-3 md:grid-cols-2">
        {d.matches.map(([a, b], k) => (
          <div key={k} className={`${card} text-[15px]`}>
            <p className="mb-1 text-[13px] font-semibold text-ink-faint">Match {k + 1}</p>
            <p>{a ? <>{entryName(a)}<Lvl e={a} /></> : <span className="text-ink-faint">Bye</span>}</p>
            <p className="text-sm text-ink-faint">vs</p>
            <p>{b ? <>{entryName(b)}<Lvl e={b} /></> : <span className="text-ink-faint">Bye</span>}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
