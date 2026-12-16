import coast from './coast.webp'
import { emptyTripState, type TripState } from '../services/trip'
import type { Trip } from '../types/trip'
import bay from './bay.webp'

const members = ['Bia', 'Ravi', 'Nina']
const dates = ['2027-06-12', '2027-06-14', '2027-06-16', '2027-06-19']

export const images = { Positano: coast, Sorrento: bay }
export type Snapshot = { trip: Trip; state: TripState }
export const storageKey = 'ourtrip:portfolio:v1'

export function seed(): Snapshot {
  const activities = [
    ['Naples', 'Pizza in the old town', 'Meet by the fountain at noon for a street food walk.'],
    ['Sorrento', 'Marina Grande at sunset', 'Take the regional train and walk down to the fishing port.'],
    ['Positano', 'Fornillo beach picnic', 'Catch the 09:20 ferry and pick up focaccia on arrival.'],
    ['Amalfi', 'Fresh pasta workshop', 'Meet the chef by the market at 14:00.'],
  ]
  const trip = {
    members, startDate: dates[0], endDate: dates[3], title: 'Italian Summer', region: 'Italy / Amalfi Coast',
    days: dates.map((date, index) => {
      const [city, title, note] = activities[index]
      return { date, city, title, note, travelers: members, stops: [{ title, note, query: city }] }
    }),
  }
  const state = emptyTripState(members)
  state.wallets[members[0]] = { currency: 'EUR', initialBudget: 95000, transactions: [
    { id: 'rail', date: '2027-06-14', title: 'Regional train', cents: 1240, kind: 'expense', category: 'Transport' },
    { id: 'lunch', date: '2027-06-12', title: 'Pizza and lemonade', cents: 1650, kind: 'expense', category: 'Food' },
  ] }
  state.expenses = [
    { id: 'dinner', title: 'Harbor dinner', payer: 'Ravi', payerConfirmed: true, currency: 'EUR', shares: members.map(member => ({ member, cents: 2450 })) },
    { id: 'taxi', title: 'Airport taxi', payer: 'Nina', payerConfirmed: true, currency: 'EUR', shares: members.map(member => ({ member, cents: 1200 })) },
  ]
  state.tickets = [
    { id: 'ferry', title: 'Sorrento to Positano', category: 'Ferry', detail: '16 Jun · 09:20 · Pier 3 · DEMO-021' },
    { id: 'class', title: 'Fresh pasta workshop', category: 'Activity', detail: '19 Jun · 14:00 · Amalfi market · DEMO-042' },
  ]
  state.bookings = [
    { id: 'house', title: 'Lemon Courtyard', kind: 'Stay', date: '2027-06-12', place: 'Naples', status: 'Confirmed', detail: 'Two nights · Triple room · Check in after 15:00' },
    { id: 'table', title: 'The Blue Oar', kind: 'Dining', date: '2027-06-14', place: 'Sorrento', status: 'Confirmed', detail: 'Terrace table for three at 19:30' },
  ]
  state.photos = [
    { id: 'sea', title: 'First glimpse from the boat', place: 'Positano', date: '2027-06-16', author: 'Bia', url: images.Positano },
    { id: 'bay', title: 'A walk along the bay', place: 'Sorrento', date: '2027-06-14', author: 'Nina', url: images.Sorrento },
  ]
  return { trip, state }
}

export const euros = (cents: number) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(cents / 100)
