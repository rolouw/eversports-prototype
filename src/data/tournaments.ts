import type { Tournament } from '../lib/types'
import { libraryImage } from './imageLibrary'

// Sample tournaments for the list page. Replace with real examples from the venue.
export const sampleTournaments: Tournament[] = [
  { id: 't1', name: 'Friday Night Americano', sport: 'padel', format: 'americano', date: '2026-12-11', start: '19:00', end: '22:00', regOpens: '2026-11-20', regCloses: '2026-12-09', status: 'registration', entries: 12, capacity: 16, unit: 'players', courts: 3, price: 20, image: libraryImage('night') },
  { id: 't6', name: 'Christmas Americano', sport: 'padel', format: 'americano', date: '2026-12-19', start: '18:00', end: '21:00', regOpens: '2026-11-21', regCloses: '2026-12-17', status: 'registration', entries: 16, capacity: 16, unit: 'players', courts: 4, price: 20, image: libraryImage('sunset') },
  { id: 't7', name: 'New Year Pairs Cup', sport: 'padel', format: 'knockout', date: '2027-01-09', start: '10:00', end: '16:00', regOpens: '2026-12-05', regCloses: '2027-01-07', status: 'registration', entries: 11, capacity: 16, unit: 'pairs', courts: 4, price: 25, image: libraryImage('trophy'), visibility: 'internal' },
  { id: 't2', name: 'Winter Club Championship', sport: 'padel', format: 'groups_ko', date: '2027-01-16', start: '09:00', end: '17:00', regOpens: '2026-12-15', regCloses: '2027-01-14', status: 'draft', entries: 0, capacity: 16, unit: 'pairs', courts: 4, price: 30, image: libraryImage('trophy') },
  { id: 't3', name: 'Mixed Mexicano', sport: 'padel', format: 'mexicano', date: '2026-12-10', start: '18:00', end: '21:00', regOpens: '2026-11-19', regCloses: '2026-12-08', status: 'ongoing', entries: 16, capacity: 16, unit: 'players', courts: 4, price: 18, image: libraryImage('sunset') },
  { id: 't4', name: 'November Americano', sport: 'padel', format: 'americano', date: '2026-11-20', start: '19:00', end: '22:00', regOpens: '2026-10-23', regCloses: '2026-11-18', status: 'finished', entries: 16, capacity: 16, unit: 'players', courts: 4, price: 20, image: libraryImage('court') },
  { id: 't5', name: 'Autumn Open', sport: 'padel', format: 'groups_ko', date: '2026-10-03', start: '09:00', end: '18:00', regOpens: '2026-08-22', regCloses: '2026-09-28', status: 'finished', entries: 14, capacity: 16, unit: 'pairs', courts: 4, price: 30, image: libraryImage('rackets') },
]
