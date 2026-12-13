import type { Draft } from './types'
import { entrantUnit, matchLengthLabel } from './sports'

// Standard rules per format, shown to players when the manager switches them on (Format step).
// A starting point a club can edit. Sources: common club practice for Americano and Mexicano
// (fixed points per match, everyone keeps their points, ranking by total points, Mexicano re-sorts
// courts by ranking each round) and padel tournament rulebooks (FIP, LTA, USA Padel) for brackets
// (deciding point at deuce, short warm-up, walkover when late, group ranking order).
// Kept in step with the format, points and match length until the manager edits the text.

export function defaultRules(d: Draft): string {
  const racket = d.sport === 'padel' || d.sport === 'tennis' // games with deuce and a serve that rotates by points
  const pair = entrantUnit(d) === 'pairs'
  const side = pair ? 'pair' : 'player'
  const sides = pair ? 'pairs' : 'players'

  const fair = [
    'Call the lines on your own side. If you cannot agree, replay the point.',
    'Report your score to the organiser straight after each match.',
  ]

  switch (d.format) {
    case 'americano':
    case 'mexicano': return [
      ...(d.format === 'mexicano' ? [
        'Round 1 is drawn. After that, courts are filled by ranking: the top 4 play on court 1, the next 4 on court 2, and so on.',
        'You get a new partner every round. On each court, teams are made as even as possible.',
      ] : ['You get a new partner and new opponents every round. The schedule is fixed before you start.']),
      `Each match is played to ${d.pointsPerMatch} points in total. Every rally is a point, there are no games or sets.`,
      racket && 'The serve passes to the next player every 4 points.',
      'You keep every point your team wins, even when you lose the match.',
      'If the round time runs out, the score at that moment counts.',
      'The player with the most points at the end wins. Level on points? Most matches won decides.',
      ...fair,
    ].filter(Boolean).map(r => `• ${r}`).join('\n')
    case 'groups_ko':
    case 'knockout': return [
      `Matches: ${matchLengthLabel(d).toLowerCase()}.`,
      racket && 'At deuce, one deciding point wins the game.',
      'Each match starts with a 5 minute warm-up.',
      `If a ${side} is more than 15 minutes late, the match goes to their opponents.`,
      ...(d.format === 'groups_ko' ? [
        `Group ranking: matches won, then the match between the tied ${sides}, then game difference, then a draw.`,
        `Group winners meet runners-up from another group in the first knockout round.`,
      ] : [
        `The draw is made after registration closes. With an uneven number of ${sides}, some get a bye into round 2.`,
      ]),
      ...fair,
    ].filter(Boolean).map(r => `• ${r}`).join('\n')
    default: return ''
  }
}
