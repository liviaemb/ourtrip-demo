import { useContext } from 'react'
import { TripContext } from '../contexts/trip'

export function useTrip() {
  const context = useContext(TripContext)
  if (!context) throw new Error('Missing trip provider')
  return context
}
