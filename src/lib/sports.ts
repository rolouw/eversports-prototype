import type { Draft, FormatId, Play, Sport } from './types'
import { venue } from '../data/venue'

type MatchLength = { id: string; label: string; minutes: number }

type SportRules = {
  name: string
  /** Ways the sport is played here; the first is the default. */
  play: Play[]
  /** How long one match takes in bracket formats (groups, knockout). Rules of thumb, tune with the venue. */
  matchLengths: MatchLength[]
  /** Americano / Mexicano: points per match on offer, and minutes per point played. */
  points: number[]
  minPerPoint: number
}

// Order as asked in the setup flow.
export const sportRules: Record<Sport, SportRules> = {
  tennis: {
    name: 'Tennis', play: ['singles', 'doubles'],
    matchLengths: [
      { id: 'one_set', label: '1 set to 6', minutes: 45 },
      { id: 'pro_set', label: 'Pro set to 8', minutes: 55 },
      { id: 'best_of_3_short', label: 'Best of 3 short sets to 4', minutes: 70 },
      { id: 'timed_30', label: 'Timed, 30 min', minutes: 30 },
    ],
    points: [16, 21, 24, 32], minPerPoint: 0.7,
  },
  badminton: {
    name: 'Badminton', play: ['singles', 'doubles'],
    matchLengths: [
      { id: 'bo3_21', label: 'Best of 3 games to 21', minutes: 35 },
      { id: 'bo3_15', label: 'Best of 3 games to 15', minutes: 25 },
      { id: 'one_21', label: '1 game to 21', minutes: 15 },
    ],
    points: [21, 31, 42], minPerPoint: 0.35,
  },
  squash: {
    name: 'Squash', play: ['singles'],
    matchLengths: [
      { id: 'bo5_11', label: 'Best of 5 games to 11', minutes: 40 },
      { id: 'bo3_11', label: 'Best of 3 games to 11', minutes: 25 },
      { id: 'timed_20', label: 'Timed, 20 min', minutes: 20 },
    ],
    points: [], minPerPoint: 0,
  },
  padel: {
    name: 'Padel', play: ['doubles'],
    matchLengths: [
      { id: 'one_set', label: '1 set to 6', minutes: 35 },
      { id: 'best_of_3_short', label: 'Best of 3 short sets', minutes: 60 },
      { id: 'timed_30', label: 'Timed, 30 min', minutes: 30 },
    ],
    points: [16, 21, 24, 32], minPerPoint: 0.6,
  },
}

export const sports = (Object.keys(sportRules) as Sport[]).map(id => ({ id, ...sportRules[id] }))

export const sportName = (s: Sport | null) => (s ? sportRules[s].name : 'Not chosen')

/** Rules for the draft's sport. Before a sport is picked, padel stands in so the estimate still works. */
export const rulesFor = (d: Pick<Draft, 'sport'>) => sportRules[d.sport ?? 'padel']

/** Americano and Mexicano rotate partners, so they need doubles. */
export const formatsFor = (play: Play): FormatId[] =>
  play === 'doubles' ? ['americano', 'mexicano', 'groups_ko', 'knockout'] : ['groups_ko', 'knockout']

export const courtsFor = (s: Sport | null) => venue.courts.filter(c => c.sport === (s ?? 'padel'))

/** What a bracket entry is called: a pair in doubles, a player in singles. Rotating formats count players. */
export const entrantUnit = (d: Pick<Draft, 'format' | 'play'>): 'players' | 'pairs' =>
  d.format === 'americano' || d.format === 'mexicano' ? 'players' : d.play === 'doubles' ? 'pairs' : 'players'

export const entrants = (d: Pick<Draft, 'format' | 'players' | 'teams'>) =>
  d.format === 'americano' || d.format === 'mexicano' ? d.players : d.teams

export const matchLengthLabel = (d: Draft) => rulesFor(d).matchLengths.find(m => m.id === d.matchLength)?.label ?? ''

/** Everything that has to change when the sport (or singles/doubles) changes, so the draft stays valid. */
export function sportDefaults(sport: Sport, d: Draft, play: Play = sportRules[sport].play[0]): Partial<Draft> {
  const r = sportRules[sport]
  const keep = <T,>(v: T, ok: T[], fallback: T) => (ok.includes(v) ? v : fallback)
  return {
    sport,
    play,
    format: d.format === null ? null : keep(d.format, formatsFor(play), 'groups_ko'),
    matchLength: keep(d.matchLength, r.matchLengths.map(m => m.id), r.matchLengths[0].id),
    pointsPerMatch: r.points.length ? keep(d.pointsPerMatch, r.points, r.points[Math.min(2, r.points.length - 1)]) : d.pointsPerMatch,
    gender: play === 'singles' && d.gender === 'mixed' ? 'open' : d.gender,
    courtIds: d.sport === sport ? d.courtIds : courtsFor(sport).slice(0, 4).map(c => c.id),
  }
}
