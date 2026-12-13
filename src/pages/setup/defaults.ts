import type { Draft, Sport, Tournament } from '../../lib/types'
import { venue } from '../../data/venue'
import { libraryImage } from '../../data/imageLibrary'
import { daysBetween, regDates } from '../../lib/registration'
import { courtsFor, sportDefaults, sportName } from '../../lib/sports'

export const defaultDraft: Draft = {
  sport: null,
  startFrom: null,
  play: 'doubles',
  name: '',
  description: '',
  templateId: null,
  descriptionAuto: false,
  showRules: true,
  rules: '',
  rulesAuto: true,
  image: null,
  date: '2027-01-16',
  start: '09:00',
  end: '13:00',
  format: 'americano',
  players: 16,
  pointsPerMatch: 24,
  rounds: 7,
  teams: 16,
  groupSize: 4,
  advancePerGroup: 2,
  matchLength: 'one_set',
  levelMin: venue.levels[0],
  levelMax: venue.levels[venue.levels.length - 1],
  gender: 'open',
  customerGroups: [],
  waitlist: true,
  courtIds: venue.courts.filter(c => c.sport === 'padel').map(c => c.id), // replaced when a sport is picked
  regOpens: '2026-12-15',
  regCloses: '2027-01-14',
  regLead: { opens: 32, closes: 2 }, // matches the three dates above
  price: 20,
  memberPrice: 15,
  onlinePayment: true,
  minEntries: 8,
  autoCancel: true,
  visibility: 'public',
}

/** "Blank tournament": nothing preselected. Date, times, format, courts, registration dates and
 *  the entry fee start empty, and Continue waits on each step until they are chosen. */
export const blankDraft = (sport: Sport): Draft => {
  const empty: Draft = { ...defaultDraft, sport, startFrom: 'blank', format: null, date: '', start: '', end: '',
    courtIds: [], regOpens: '', regCloses: '', regLead: null, price: null, memberPrice: null }
  return { ...empty, ...sportDefaults(sport, empty), courtIds: [] }
}

// Templates per sport. Each patch keeps the draft valid for that sport (play, format, match length).
/** `intro`: first lines of the description the template writes (lib/description.ts). */
export type Template = { id: string; title: string; text: string; sport: Sport; intro: string; patch: Partial<Draft> }
const social = (sport: Sport, points: number): Template[] => [
  { id: `${sport}-social`, sport, title: 'Social Americano', text: '16 players, 3 hours, rotating partners',
    intro: `A relaxed evening of ${sportName(sport).toLowerCase()} with new partners every round. Good games at every level, and a nice way to meet other players.`,
    patch: { play: 'doubles', image: libraryImage('night'), format: 'americano', name: 'Friday Night Americano', players: 16, rounds: 7, pointsPerMatch: points, start: '19:00', end: '22:00' } },
  { id: `${sport}-mex`, sport, title: 'Mixed Mexicano', text: '16 players, balanced games by ranking',
    intro: 'Competitive fun for mixed pairs. After every round, players are matched by their score, so every game stays close.',
    patch: { play: 'doubles', image: libraryImage('sunset'), format: 'mexicano', name: 'Mixed Mexicano', players: 16, rounds: 6, pointsPerMatch: points, gender: 'mixed', start: '18:00', end: '21:00' } },
]
export const templates: Template[] = [
  ...social('padel', 24),
  { id: 'padel-champ', sport: 'padel', title: 'Club championship', text: '16 pairs, groups then knockout, full day',
    intro: 'Our club championship: a full day of competitive padel to find the best pair in the club. Group matches in the morning, knockouts in the afternoon.',
    patch: { play: 'doubles', image: libraryImage('trophy'), format: 'groups_ko', name: 'Club Championship', teams: 16, groupSize: 4, advancePerGroup: 2, matchLength: 'one_set', start: '09:00', end: '18:00' } },

  { id: 'tennis-champ', sport: 'tennis', title: 'Singles championship', text: '16 players, groups then knockout, full day',
    intro: 'A full day of competitive singles tennis to find the club champion. Group matches first, then knockouts.',
    patch: { play: 'singles', image: libraryImage('trophy'), format: 'groups_ko', name: 'Singles Championship', teams: 16, groupSize: 4, advancePerGroup: 2, matchLength: 'one_set', start: '09:00', end: '19:00' } },
  // 3 tennis courts: 12 players fill them exactly, so nobody waits between rounds.
  ...social('tennis', 21).slice(0, 1).map(t => ({ ...t, title: 'Doubles Americano', text: '12 players, 3 hours, rotating partners', patch: { ...t.patch, image: libraryImage('ball'), name: 'Doubles Americano', players: 12, rounds: 6 } })),
  { id: 'tennis-cup', sport: 'tennis', title: 'Weekend cup', text: '16 players, knockout, pro sets',
    intro: 'A one-day tennis cup in knockout format. Every match counts: win and you play on.',
    patch: { play: 'singles', image: libraryImage('ball'), format: 'knockout', name: 'Weekend Cup', teams: 16, matchLength: 'pro_set', start: '09:00', end: '16:00' } },

  { id: 'badminton-champ', sport: 'badminton', title: 'Club championship', text: '16 players, groups then knockout',
    intro: 'Our badminton club championship. Group matches first, then knockouts to find the club champion.',
    patch: { play: 'singles', image: libraryImage('trophy'), format: 'groups_ko', name: 'Club Championship', teams: 16, groupSize: 4, advancePerGroup: 2, matchLength: 'bo3_21', start: '09:00', end: '16:00' } },
  ...social('badminton', 21).slice(0, 1).map(t => ({ ...t, title: 'Doubles Americano', text: '16 players, 2 hours, rotating partners', patch: { ...t.patch, name: 'Doubles Americano', end: '21:00' } })),

  { id: 'squash-champ', sport: 'squash', title: 'Club championship', text: '16 players, groups then knockout, full day',
    intro: 'Our squash club championship: a full day of competitive matches. Group matches first, then knockouts to find the club champion.',
    patch: { play: 'singles', image: libraryImage('trophy'), format: 'groups_ko', name: 'Club Championship', teams: 16, groupSize: 4, advancePerGroup: 2, matchLength: 'bo5_11', start: '09:00', end: '18:00' } },
  { id: 'squash-ko', sport: 'squash', title: 'Knockout night', text: '16 players, best of 3, one evening',
    intro: 'An evening of knockout squash. Win and you play on, until one player is left.',
    patch: { play: 'singles', image: libraryImage('night'), format: 'knockout', name: 'Knockout Night', teams: 16, matchLength: 'bo3_11', start: '18:00', end: '21:30' } },
]

/** Prefill the wizard from an existing tournament. `again` = a new copy of a past one. */
export const draftFrom = (t: Tournament, again: boolean): Draft => {
  const base: Draft = { ...defaultDraft, format: t.format }
  const date = again ? defaultDraft.date : t.date
  // A copy opens and closes registration exactly as many days before the new date as the original did.
  const regLead = !again ? null
    : t.regOpens && t.regCloses && t.date ? { opens: daysBetween(t.regOpens, t.date), closes: daysBetween(t.regCloses, t.date), copied: true }
    : defaultDraft.regLead
  return {
    ...base,
    ...sportDefaults(t.sport, base, t.unit === 'pairs' || t.format === 'americano' || t.format === 'mexicano' ? 'doubles' : 'singles'),
    startFrom: again ? 'duplicate' : 'blank',
    name: again ? t.name.replace(/^(November|Autumn) /, '') : t.name,
    image: t.image ?? libraryImage(t.format === 'groups_ko' ? 'trophy' : t.format === 'mexicano' ? 'sunset' : 'night'),
    date,
    regLead,
    ...(again ? regDates(date, regLead) : { regOpens: t.regOpens ?? base.regOpens, regCloses: t.regCloses ?? base.regCloses }),
    start: t.start,
    end: t.end,
    price: t.price,
    courtIds: courtsFor(t.sport).slice(0, t.courts).map(c => c.id),
    ...(t.format === 'americano' || t.format === 'mexicano' ? { players: t.capacity } : { teams: t.capacity }),
  }
}
