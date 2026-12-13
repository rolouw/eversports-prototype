import type { RegLead } from './types'

// Registration dates are kept as a distance from the tournament day. Moving the tournament moves
// them along; a copied tournament starts with the exact gaps of the original.
// Dates are 'YYYY-MM-DD' strings. UTC maths, so daylight saving never adds or drops a day.
const DAY = 86_400_000
const utc = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) }
const todayIso = () => new Date().toLocaleDateString('sv')

export const daysBetween = (from: string, to: string) => Math.round((utc(to) - utc(from)) / DAY)
const daysBefore = (date: string, n: number) => new Date(utc(date) - n * DAY).toISOString().slice(0, 10)

/** Registration dates for a tournament on `date`. A date that would already have passed becomes today. */
export function regDates(date: string, lead: RegLead | null): { regOpens?: string; regCloses?: string } {
  if (!date || !lead) return {}
  const today = todayIso()
  const later = (s: string) => (s < today ? today : s)
  return { regOpens: later(daysBefore(date, lead.opens)), regCloses: later(daysBefore(date, lead.closes)) }
}
