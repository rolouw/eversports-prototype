import type { Tournament } from './types'
import { venue } from '../data/venue'
import { courtsFor } from './sports'

// Sample sign-ups and a preliminary draw for the tournament detail page. Generated, not stored:
// the same tournament always gets the same players (seeded by its id), so the page is stable
// between visits. "Reshuffle" changes the seed for the draw only.

export type Entry = {
  id: string
  /** One name for players, two for pairs. */
  names: string[]
  level: string
  member: boolean
  signedUp: string // YYYY-MM-DD
}

const first = ['Lena', 'Jonas', 'Sofia', 'Lukas', 'Mia', 'David', 'Emma', 'Felix', 'Anna', 'Paul', 'Laura', 'Max',
  'Sara', 'Elias', 'Nina', 'Tobias', 'Julia', 'Marco', 'Clara', 'Leon', 'Hannah', 'Ali', 'Eva', 'Niklas', 'Maya',
  'Simon', 'Lea', 'Daniel', 'Zoe', 'Fabian', 'Ines', 'Matteo', 'Lisa', 'Jakob', 'Amira', 'Florian', 'Chiara', 'Moritz',
  'Valentina', 'Benedikt', 'Selin', 'Raphael', 'Marie', 'Adrian', 'Theresa', 'Luca', 'Katharina', 'Samuel']
const last = ['Gruber', 'Huber', 'Bauer', 'Wagner', 'Müller', 'Pichler', 'Steiner', 'Moser', 'Mayer', 'Hofer', 'Leitner',
  'Berger', 'Fuchs', 'Eder', 'Fischer', 'Schmid', 'Winkler', 'Weber', 'Schwarz', 'Maier', 'Reiter', 'Schneider',
  'Novak', 'Horvath', 'Yilmaz', 'Rossi', 'García', 'Kovač', 'Lang', 'Brandstätter']

// Small deterministic random generator (mulberry32), seeded from a string.
function rng(seed: string) {
  let h = 1779033703
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const pick = <T,>(r: () => number, xs: T[]) => xs[Math.floor(r() * xs.length)]
function shuffle<T>(xs: T[], r: () => number): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const addDays = (iso: string, n: number) => new Date(Date.parse(iso + 'T12:00Z') + n * 86_400_000).toISOString().slice(0, 10)

/** Who has signed up, plus a short waitlist once the tournament is full. */
export function signUps(t: Tournament): { entries: Entry[]; waitlist: Entry[] } {
  const r = rng(t.id)
  const per = t.unit === 'pairs' ? 2 : 1
  const used = new Set<string>()
  const person = () => {
    for (;;) { const n = `${pick(r, first)} ${pick(r, last)}`; if (!used.has(n)) { used.add(n); return n } }
  }
  // Most players sit in the middle levels.
  const levels = venue.levels
  const level = () => levels[Math.min(levels.length - 1, Math.floor((r() + r()) / 2 * levels.length))]
  const opens = t.regOpens ?? addDays(t.date || '2026-12-01', -28)
  // Nobody signs up in the future: an open tournament's sign-ups stop at today.
  const today = new Date().toLocaleDateString('sv')
  const close = [t.regCloses ?? t.date, today].filter(Boolean).sort()[0]
  const span = Math.max(1, Math.round((Date.parse(close + 'T12:00Z') - Date.parse(opens + 'T12:00Z')) / 86_400_000) + 1)
  const make = (k: number, prefix: string): Entry => ({
    id: `${prefix}${k}`,
    names: Array.from({ length: per }, person),
    level: level(),
    member: r() < 0.55,
    signedUp: addDays(opens, Math.floor(r() * span)),
  })
  const entries = Array.from({ length: t.entries }, (_, k) => make(k, 'e')).sort((a, b) => a.signedUp.localeCompare(b.signedUp))
  const full = t.entries >= t.capacity && t.status === 'registration'
  const waitlist = full ? Array.from({ length: 3 }, (_, k) => make(k, 'w')) : []
  return { entries, waitlist }
}

export const entryName = (e: Entry) => e.names.join(' & ')
const levelRank = (l: string) => venue.levels.indexOf(l)

export type Match = { court: string; a: Entry[]; b: Entry[] }
export type Draw =
  | { kind: 'rounds'; waves: Match[][]; resting: Entry[] }
  | { kind: 'groups'; groups: { name: string; entries: Entry[] }[]; knockout: [string, string][] }
  | { kind: 'bracket'; matches: [Entry | null, Entry | null][] }
  | { kind: 'empty' }

/** A preliminary draw from the current sign-ups. `shuffle` > 0 gives another, equally fair, draw. */
export function draw(t: Tournament, entries: Entry[], shuffleNo = 0, groupSize = 4, advance = 2): Draw {
  const r = rng(`${t.id}-draw-${shuffleNo}`)
  const courts = courtsFor(t.sport).slice(0, Math.max(1, t.courts)).map(c => c.name)
  if (entries.length < 4 || !t.format) return { kind: 'empty' }

  if (t.format === 'americano' || t.format === 'mexicano') {
    // Round 1 is random in both. Four players per court, two against two.
    const order = shuffle(entries, r)
    const games = Math.floor(order.length / 4)
    const matches: Match[] = Array.from({ length: games }, (_, g) => {
      const four = order.slice(g * 4, g * 4 + 4)
      return { court: courts[g % courts.length], a: four.slice(0, 2), b: four.slice(2, 4) }
    })
    const waves: Match[][] = []
    for (let g = 0; g < matches.length; g += courts.length) waves.push(matches.slice(g, g + courts.length))
    return { kind: 'rounds', waves, resting: order.slice(games * 4) }
  }

  // Brackets: seed by level (best first), random order within a level.
  const seeded = shuffle(entries, r).sort((a, b) => levelRank(b.level) - levelRank(a.level))

  if (t.format === 'groups_ko') {
    const n = Math.max(2, Math.ceil(seeded.length / groupSize))
    const groups = Array.from({ length: n }, (_, g) => ({ name: `Group ${String.fromCharCode(65 + g)}`, entries: [] as Entry[] }))
    // Snake order (A B C D D C B A ...) keeps the groups even in level.
    seeded.forEach((e, k) => { const row = Math.floor(k / n), col = k % n; groups[row % 2 ? n - 1 - col : col].entries.push(e) })
    const knockout: [string, string][] = []
    for (let g = 0; g < n; g += 2) {
      const x = groups[g].name.slice(-1), y = groups[(g + 1) % n].name.slice(-1)
      knockout.push([`Winner ${x}`, advance > 1 ? `Runner-up ${y}` : `Winner ${y}`])
      if (advance > 1 && n > 1) knockout.push([`Winner ${y}`, `Runner-up ${x}`])
    }
    return { kind: 'groups', groups, knockout }
  }

  // Knockout: standard seeding (1 v last, 2 v second last...), byes go to the top seeds.
  const size = 2 ** Math.ceil(Math.log2(seeded.length))
  let order = [1]
  while (order.length < size) order = order.flatMap(s => [s, order.length * 2 + 1 - s])
  const slot = (s: number) => seeded[s - 1] ?? null
  const matches: [Entry | null, Entry | null][] = []
  for (let k = 0; k < order.length; k += 2) matches.push([slot(order[k]), slot(order[k + 1])])
  return { kind: 'bracket', matches }
}
