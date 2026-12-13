import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Shell } from './components/Shell'
import { TournamentList } from './pages/TournamentList'
import { TournamentDetail } from './pages/TournamentDetail'
import { SetupWizard, type SaveKind, type WizardMode } from './pages/setup/SetupWizard'
import { sampleTournaments } from './data/tournaments'
import { entrantUnit, entrants } from './lib/sports'
import type { Draft, Tournament } from './lib/types'
import type { Entry } from './lib/draw'

// Tournaments saved or published in this session, with the full setup so "Manage" reopens it as it was.
// Kept in memory only: a reload goes back to the sample data.
type Saved = { t: Tournament; d: Draft }

const toTournament = (d: Draft, id: string, status: Tournament['status'], entries: number): Tournament => {
  return {
    id, status, entries,
    name: d.name.trim() || 'Untitled tournament',
    sport: d.sport ?? 'padel',
    format: d.format, date: d.date, start: d.start, end: d.end,
    capacity: entrants(d), unit: entrantUnit(d),
    courts: d.courtIds.length, price: d.price ?? 0, regOpens: d.regOpens, regCloses: d.regCloses, image: d.image,
    visibility: d.visibility,
  }
}

// Hash routing so the build works as a static preview and a reload keeps the modal open:
// #tournaments, #view/<id> (detail page), #new (create), #manage/<id> (edit), #again/<id> (run a past one again).
const readHash = () => location.hash.replace('#', '')

export default function App() {
  const [hash, setHash] = useState(readHash)
  const [key, setKey] = useState(0) // fresh wizard state each time it opens
  const [saved, setSaved] = useState<Saved[]>([])
  const [toast, setToast] = useState('')
  // Players a manager added by hand on a tournament's page (hidden tournaments), by tournament id.
  const [added, setAdded] = useState<Record<string, Entry[]>>({})
  useEffect(() => {
    const on = () => { setHash(readHash()); setKey(k => k + 1) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(id)
  }, [toast])

  // Edited ones keep their place in the list; new ones go on top.
  const edited = (t: Tournament) => saved.find(s => s.t.id === t.id)?.t ?? t
  const all = [...saved.filter(s => !sampleTournaments.some(t => t.id === s.t.id)).map(s => s.t), ...sampleTournaments.map(edited)]

  const [route, id] = hash.split('/')
  const t = all.find(x => x.id === id)
  const mode: WizardMode | null =
    route === 'new' ? { kind: 'create' }
    : route === 'manage' && t ? { kind: 'manage', t, draft: saved.find(s => s.t.id === t.id)?.d }
    : route === 'again' && t ? { kind: 'again', t }
    : null

  const save = (d: Draft, kind: SaveKind) => {
    const orig = mode?.kind === 'manage' ? mode.t : undefined
    const live = orig && orig.status !== 'draft'
    const status = kind === 'draft' ? 'draft' : live ? orig.status : 'registration'
    // Once live, registration dates no longer follow the tournament date on their own,
    if (status !== 'draft') d = { ...d, regLead: null, descriptionAuto: false, rulesAuto: false } // and the description and rules stop following the details
    const next = toTournament(d, orig?.id ?? `s${Date.now()}`, status, orig?.entries ?? 0)
    setSaved(prev => prev.some(s => s.t.id === next.id) ? prev.map(s => s.t.id === next.id ? { t: next, d } : s) : [{ t: next, d }, ...prev])
    if (kind === 'draft') setToast(`Draft saved. Find "${next.name}" under Upcoming.`)
    else if (live) setToast('Changes saved.')
  }
  const close = () => { location.hash = 'tournaments' }

  return (
    <Shell>
      {route === 'view' && t
        ? <TournamentDetail key={t.id} t={t} draft={saved.find(s => s.t.id === t.id)?.d} added={added[t.id] ?? []}
            onAdd={e => setAdded(a => ({ ...a, [t.id]: [...(a[t.id] ?? []), e] }))} />
        : <TournamentList tournaments={all.map(x => ({ ...x, entries: x.entries + (added[x.id]?.length ?? 0) }))} />}
      {mode && <SetupWizard key={key} mode={mode} onClose={close} onSave={save} />}
      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-xl bg-ink px-4 py-3 text-[15px] text-white shadow-xl">
          <CheckCircle2 size={18} className="text-brand-100" /> {toast}
        </div>
      )}
    </Shell>
  )
}
