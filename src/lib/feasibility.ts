import type { Draft } from './types'
import { entrantUnit, rulesFor } from './sports'

// Rough rules of thumb (see CLAUDE.md for sources). Tune with the real venue.
// Minutes per point and per match differ by sport: see lib/sports.ts.
const CHANGEOVER_MIN = 3

export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const toTime = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`

export type Estimate = {
  matches: number
  minutes: number
  available: number
  endsAt: string
  fits: boolean
  notes: string[]
}

export function estimate(d: Draft): Estimate {
  // Nothing to estimate until a format and a time slot are chosen (a blank start leaves them empty).
  if (!d.format || !d.start || !d.end) return { matches: 0, minutes: 0, available: 0, endsAt: d.start, fits: false, notes: [] }
  const courts = Math.max(d.courtIds.length, 0)
  const available = Math.max(toMin(d.end) - toMin(d.start), 0)
  const notes: string[] = []
  let matches = 0
  let minutes = 0

  if (courts === 0) {
    return { matches: 0, minutes: 0, available, endsAt: d.start, fits: false, notes: ['Pick at least one court.'] }
  }

  const rules = rulesFor(d)
  const unit = entrantUnit(d)
  const matchLen = (rules.matchLengths.find(m => m.id === d.matchLength) ?? rules.matchLengths[0]).minutes + CHANGEOVER_MIN

  if (d.format === 'americano' || d.format === 'mexicano') {
    const gamesPerRound = Math.floor(d.players / 4)
    const waves = Math.ceil(gamesPerRound / courts)
    const matchMin = d.pointsPerMatch * rules.minPerPoint + CHANGEOVER_MIN
    matches = gamesPerRound * d.rounds
    minutes = d.rounds * waves * matchMin
    const resting = d.players - Math.min(gamesPerRound, courts) * 4
    if (d.players % 4 !== 0) notes.push(`${d.players % 4} player(s) sit out each round. Use a multiple of 4 to avoid that.`)
    if (waves > 1) notes.push(`More games than courts: each round runs in ${waves} waves, ${resting} players wait.`)
    if (courts > gamesPerRound) notes.push(`${courts - gamesPerRound} court(s) stay empty. Add players or free those courts.`)
  } else if (d.format === 'knockout') {
    const n = Math.max(d.teams, 2)
    const size = 2 ** Math.ceil(Math.log2(n))
    matches = n - 1
    // Round 1 has n - size/2 matches (the rest are byes); later rounds halve.
    let rounds = 0
    for (let m = n - size / 2, left = size / 2; left >= 1; m = left / 2, left /= 2) rounds += Math.ceil(Math.max(m, 0) / courts)
    minutes = rounds * matchLen
    if (size !== n) notes.push(`${size - n} bye(s) in round 1: ${n} ${unit} in a ${size}-draw.`)
    notes.push(`${Math.log2(size)} rounds, ${matches} matches.`)
  } else {
    const groups = Math.ceil(d.teams / d.groupSize)
    const base = Math.floor(d.teams / groups)
    const extra = d.teams % groups
    let groupMatches = 0
    for (let g = 0; g < groups; g++) { const n = base + (g < extra ? 1 : 0); groupMatches += (n * (n - 1)) / 2 }
    const koTeams = groups * d.advancePerGroup
    const koSize = 2 ** Math.ceil(Math.log2(Math.max(koTeams, 2)))
    const koMatches = koTeams - 1
    matches = groupMatches + koMatches
    // Group stage packs across courts; KO rounds wait for the previous round.
    let ko = 0
    for (let left = koSize; left > 1; left /= 2) ko += Math.ceil(left / 2 / courts)
    minutes = (Math.ceil(groupMatches / courts) + ko) * matchLen
    if (koSize !== koTeams) notes.push(`${koSize - koTeams} bye(s) in the knockout: ${koTeams} ${unit} in a ${koSize}-draw.`)
    notes.push(`${groups} groups, ${groupMatches} group matches, ${koMatches} knockout matches.`)
  }

  const endsAt = toTime(toMin(d.start) + minutes)
  return { matches, minutes: Math.round(minutes), available, endsAt, fits: minutes <= available, notes }
}

export function conflicts(d: Draft, bookings: { courtId: string; date: string; start: string; end: string; label: string }[]) {
  const s = toMin(d.start), e = toMin(d.end)
  return bookings.filter(b => b.date === d.date && d.courtIds.includes(b.courtId) && toMin(b.start) < e && toMin(b.end) > s)
}
