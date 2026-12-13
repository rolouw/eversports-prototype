export type Sport = 'tennis' | 'badminton' | 'squash' | 'padel'

export type Play = 'singles' | 'doubles'

export type FormatId = 'americano' | 'mexicano' | 'groups_ko' | 'knockout'

export type TournamentStatus = 'draft' | 'registration' | 'ongoing' | 'finished' | 'cancelled'

export type Tournament = {
  id: string
  name: string
  sport: Sport
  format: FormatId | null // null: a draft saved before a format was chosen
  date: string // YYYY-MM-DD
  start: string
  end: string
  status: TournamentStatus
  entries: number
  capacity: number
  unit: 'players' | 'pairs'
  courts: number
  price: number
  regOpens?: string
  regCloses?: string
  /** Cover image (library path or data URL); none shows a sport icon on the list page. */
  image?: string | null
  /** Hidden ('internal') tournaments are not bookable: the manager adds players by hand. */
  visibility?: 'public' | 'internal'
}

/** Days before the tournament that registration opens and closes. `copied`: taken from the original
 *  tournament and not changed by hand since. */
export type RegLead = { opens: number; closes: number; copied?: boolean }

/** Everything the setup wizard collects. */
export type Draft = {
  /** Asked first on the Start step; the rest of the step appears once it is chosen. */
  sport: Sport | null
  startFrom: 'blank' | 'template' | 'duplicate' | null // null: not chosen yet
  /** Fixed for padel (doubles) and squash (singles); a choice for tennis and badminton. */
  play: Play
  name: string
  description: string
  /** Chosen template: its description is written for you (lib/description.ts). */
  templateId: string | null
  /** True while the description is the template's own text: it then follows the details. Typing stops that. */
  descriptionAuto: boolean
  /** Cover image: a library path or an uploaded file as a data URL. */
  image: string | null
  /** Empty ('' or null) until chosen: a blank start preselects nothing. */
  date: string
  start: string
  end: string
  format: FormatId | null
  // Americano / Mexicano
  players: number
  pointsPerMatch: number
  rounds: number
  // Groups + knockout, Knockout: entries are pairs in doubles, players in singles
  teams: number
  groupSize: number
  advancePerGroup: number
  /** One of the sport's match lengths (lib/sports.ts). */
  matchLength: string
  /** Rules shown to players (Format step). `rulesAuto`: still the standard text for the format,
   *  which follows the format and numbers until the manager edits it. */
  showRules: boolean
  rules: string
  rulesAuto: boolean
  // Eligibility
  levelMin: string
  levelMax: string
  gender: 'open' | 'men' | 'women' | 'mixed'
  customerGroups: string[]
  waitlist: boolean
  // Courts
  courtIds: string[]
  // Registration & price
  regOpens: string
  regCloses: string
  /** Keeps the registration dates at the same distance when the date moves; null: they stay put. */
  regLead: RegLead | null
  price: number | null
  memberPrice: number | null
  onlinePayment: boolean
  minEntries: number
  autoCancel: boolean
  visibility: 'public' | 'internal' // members-only entry is set with customer groups on the Players step
}
