import type { Draft } from './types'
import { formats } from './formats'
import { entrantUnit } from './sports'

// Player-facing description that a template writes for you. Modelled on how venues describe their
// own tournaments (intro, how it works, cancellations, prizes), kept short and generic.
// It leaves out anything the wizard's own fields already show players (where, when, price, level,
// dates, places, numbers of rounds or points), so the text never repeats or contradicts them.
// It still follows the format and singles/doubles until the manager edits it (`descriptionAuto`).

function howItWorks(d: Draft): string[] {
  const pairs = entrantUnit(d) === 'pairs'
  const signUp = pairs ? 'Sign up as a pair.' : d.play === 'doubles' ? 'Sign up on your own. We mix the pairs.' : 'Sign up on your own.'
  const rules: Record<NonNullable<Draft['format']>, string[]> = {
    americano: [
      'Partners and opponents change every round.',
      'Every point you win counts for you. The player with the most points at the end wins.',
    ],
    mexicano: [
      'The first round is drawn. After that, players are matched by their score, so games stay close.',
      'Every point you win counts for you. The player with the most points at the end wins.',
    ],
    groups_ko: [
      `${pairs ? 'Pairs play every other pair' : 'Players play every other player'} in their group.`,
      'The best of each group go through to the knockout rounds.',
      'Level on wins? The match between them decides, then games won and lost.',
    ],
    knockout: [
      `Win and you play on, lose and your ${pairs ? 'pair is' : 'tournament is'} out.`,
    ],
  }
  return [signUp, ...(d.format ? rules[d.format] : [])]
}

export function templateDescription(d: Draft, intro: string): string {
  const f = d.format ? formats[d.format] : null
  const sections: [string, string[]][] = [
    [f ? `How it works (${f.name})` : 'How it works', howItWorks(d)],
    ['Cancellations', [
      'Cancel at least 48 hours before the start, so someone else can take your place.',
      'If you do not show up or cancel later, the entry fee is not refunded.',
    ]],
    ['Prizes', ['🥇 1st place: to be announced', '🥈 2nd place: to be announced', '🥉 3rd place: to be announced']],
  ]
  return [
    intro,
    ...sections.map(([title, lines]) => `${title}\n${lines.map(l => `• ${l}`).join('\n')}`),
    'Questions? Contact us via email.',
  ].join('\n\n')
}
