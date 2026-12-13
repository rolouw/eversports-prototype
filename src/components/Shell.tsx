import { CalendarDays, Users, Dumbbell, Trophy, Settings, BarChart3 } from 'lucide-react'
import type { ReactNode } from 'react'
import { venue } from '../data/venue'

const nav = [
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Customers', icon: Users },
  { label: 'Activities', icon: Dumbbell },
  { label: 'Tournaments', icon: Trophy, active: true },
  { label: 'Reports', icon: BarChart3 },
  { label: 'Settings', icon: Settings },
]

// Matches the brief's frame: logo top left, welcome message top right.
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full">
      <aside className="relative z-10 hidden w-60 shrink-0 bg-white shadow-panel md:block">
        <div className="flex h-16 items-center px-6">
          <img src={`${import.meta.env.BASE_URL}brand/eversports-logo.png`} alt="Eversports" className="h-6 w-auto" />
        </div>
        <nav className="space-y-1 px-3 py-2">
          {nav.map(({ label, icon: Icon, active }) => (
            <a key={label} href={active ? '#tournaments' : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] ${active ? 'bg-brand-50 font-semibold text-brand-700' : 'text-ink-soft hover:bg-canvas'}`}>
              <Icon size={18} /> {label}
            </a>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-end bg-white px-6">
          <span className="flex items-center gap-3 text-sm">
            <span>Welcome, <b>{venue.adminName}</b></span>
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-violet-600 text-sm font-semibold text-white">
              {venue.adminName.charAt(0).toUpperCase()}
            </span>
          </span>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
