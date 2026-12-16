import { createContext, type Dispatch, type SetStateAction } from 'react'
import type { Member, Trip } from '../types/trip'
import type { TripState } from '../services/trip'

export const TripContext = createContext<{ state: TripState; setState: Dispatch<SetStateAction<TripState>>; trip: Trip; member: Member } | null>(null)
