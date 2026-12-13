import type { FormatId } from './types'

export const formats: Record<FormatId, {
  name: string
  oneLiner: string
  /** Bracket formats in doubles: entries are fixed pairs, so the copy says so. */
  oneLinerPairs?: string
  bestFor: string
  /** rotating: partners change every round, counts players. bracket: fixed entries (players or pairs). */
  kind: 'rotating' | 'bracket'
  range: [number, number]
  typical: string
}> = {
  americano: {
    name: 'Americano',
    oneLiner: 'Partners and opponents rotate every round. Everyone collects their own points.',
    bestFor: 'Social evenings, mixed groups',
    kind: 'rotating',
    range: [8, 24],
    typical: '2 to 3 hours',
  },
  mexicano: {
    name: 'Mexicano',
    oneLiner: 'Like Americano, but each round pairs players by their current ranking, so games stay close.',
    bestFor: 'Mixed levels, competitive fun',
    kind: 'rotating',
    range: [8, 24],
    typical: '2 to 3 hours',
  },
  groups_ko: {
    name: 'Groups + knockout',
    oneLiner: 'Everyone plays a few matches in a small group, then the best move into a knockout bracket.',
    oneLinerPairs: 'Players enter as fixed pairs. Each pair plays a few matches in a small group, then the best pairs move into a knockout bracket.',
    bestFor: 'Club championships, a clear winner',
    kind: 'bracket',
    range: [8, 32],
    typical: 'A full day',
  },
  knockout: {
    name: 'Knockout',
    oneLiner: 'Lose once and you are out. The fastest way to a winner.',
    oneLinerPairs: 'Players enter as fixed pairs. Lose once and your pair is out. The fastest way to a winner.',
    bestFor: 'Short events, cups',
    kind: 'bracket',
    range: [4, 32],
    typical: '2 to 5 hours',
  },
}
