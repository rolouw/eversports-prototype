import type { Sport } from '../lib/types'

// Line icons in the same style as lucide (24px grid, 2px stroke, round caps), drawn for each sport.
// Drawn larger than the 22px card icons, but the stroke is scaled down so lines render at the same
// weight as theirs (2 units at 22px = 1.83px), whatever the size.
export function SportIcon({ sport, size = 30, className = '' }: { sport: Sport; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={(2 * 22) / size}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {paths[sport]}
    </svg>
  )
}

const paths: Record<Sport, React.ReactNode> = {
  // Tennis ball: circle with its two seams.
  tennis: <>
    <circle cx="12" cy="12" r="9" />
    <path d="M5.6 5.6a9 9 0 0 1 0 12.8" />
    <path d="M18.4 5.6a9 9 0 0 0 0 12.8" />
  </>,
  // Shuttlecock: cork at the bottom, feather skirt fanning up.
  badminton: <>
    <path d="M9 18a3 3 0 0 0 6 0Z" />
    <path d="M9 18 5 4h14l-4 14" />
    <path d="M10.3 4 11 18" /><path d="M13.7 4 13 18" />
    <path d="M6.2 9h11.6" />
  </>,
  // Squash: long teardrop racket head, thin throat and handle, ball beside it.
  squash: <>
    <path d="M10 3c3.3 0 5 2.6 5 5.5 0 3.2-2.2 5.5-5 5.5S5 11.7 5 8.5C5 5.6 6.7 3 10 3Z" />
    <path d="M10 14v7" />
    <circle cx="18" cy="18" r="2" />
  </>,
  // Padel: solid round paddle with holes and a short handle.
  padel: <>
    <path d="M12 2c4 0 6 2.8 6 6.5 0 3.8-2.7 6.5-6 6.5s-6-2.7-6-6.5C6 4.8 8 2 12 2Z" />
    <path d="M10.5 15v6h3v-6" />
    {/* even grid of holes */}
    <circle cx="9.5" cy="6" r=".5" fill="currentColor" /><circle cx="12" cy="6" r=".5" fill="currentColor" /><circle cx="14.5" cy="6" r=".5" fill="currentColor" /><circle cx="9.5" cy="8.5" r=".5" fill="currentColor" /><circle cx="12" cy="8.5" r=".5" fill="currentColor" /><circle cx="14.5" cy="8.5" r=".5" fill="currentColor" /><circle cx="9.5" cy="11" r=".5" fill="currentColor" /><circle cx="12" cy="11" r=".5" fill="currentColor" /><circle cx="14.5" cy="11" r=".5" fill="currentColor" />
  </>,
}
