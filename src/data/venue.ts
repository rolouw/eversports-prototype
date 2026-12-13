// ─────────────────────────────────────────────────────────────
// VENUE DATA: replace this with the real padel club's details.
// Everything else in the prototype reads from here.
// ─────────────────────────────────────────────────────────────

export type Court = {
  id: string
  name: string
  sport: 'tennis' | 'badminton' | 'squash' | 'padel'
  type: 'indoor' | 'outdoor'
  /** Court hire price per hour in EUR, shown for context in the setup flow. */
  pricePerHour: number
}

export type Booking = { courtId: string; date: string; start: string; end: string; label: string }

export const venue = {
  name: 'Sample Padel Club', // TODO: real venue name
  city: 'Vienna',
  adminName: 'Manager',
  openingHours: { open: '07:00', close: '23:00' },
  courts: [
    { id: 'c1', sport: 'padel', name: 'Padel court 1', type: 'indoor', pricePerHour: 36 },
    { id: 'c2', sport: 'padel', name: 'Padel court 2', type: 'indoor', pricePerHour: 36 },
    { id: 'c3', sport: 'padel', name: 'Padel court 3', type: 'indoor', pricePerHour: 36 },
    { id: 'c4', sport: 'padel', name: 'Padel court 4', type: 'outdoor', pricePerHour: 28 },
    { id: 't1', sport: 'tennis', name: 'Tennis court 1', type: 'outdoor', pricePerHour: 24 },
    { id: 't2', sport: 'tennis', name: 'Tennis court 2', type: 'outdoor', pricePerHour: 24 },
    { id: 't3', sport: 'tennis', name: 'Tennis court 3', type: 'indoor', pricePerHour: 32 },
    { id: 's1', sport: 'squash', name: 'Squash court 1', type: 'indoor', pricePerHour: 18 },
    { id: 's2', sport: 'squash', name: 'Squash court 2', type: 'indoor', pricePerHour: 18 },
    { id: 's3', sport: 'squash', name: 'Squash court 3', type: 'indoor', pricePerHour: 18 },
    { id: 'b1', sport: 'badminton', name: 'Badminton court 1', type: 'indoor', pricePerHour: 16 },
    { id: 'b2', sport: 'badminton', name: 'Badminton court 2', type: 'indoor', pricePerHour: 16 },
    { id: 'b3', sport: 'badminton', name: 'Badminton court 3', type: 'indoor', pricePerHour: 16 },
    { id: 'b4', sport: 'badminton', name: 'Badminton court 4', type: 'indoor', pricePerHour: 16 },
  ] as Court[],
  /** Existing Eversports customer groups the provider can restrict entry to. */
  customerGroups: ['Members', 'Juniors', 'Monday league', 'Staff'],
  /** Level scale used by the venue. Padel often uses 1.0 to 7.0. */
  levels: ['Beginner', 'Intermediate', 'Advanced', 'Pro'],
  /** Existing calendar bookings, used to show court conflicts during setup. */
  bookings: [
    { courtId: 'c2', date: '2027-01-16', start: '11:00', end: '12:00', label: 'Private lesson' },
    { courtId: 'c4', date: '2027-01-16', start: '09:00', end: '10:30', label: 'Recurring booking' },
    { courtId: 't1', date: '2027-01-16', start: '10:00', end: '11:00', label: 'Coaching session' },
    { courtId: 's2', date: '2027-01-16', start: '09:00', end: '10:00', label: 'League match' },
    { courtId: 'b1', date: '2027-01-16', start: '12:00', end: '14:00', label: 'School group' },
  ] as Booking[],
}
