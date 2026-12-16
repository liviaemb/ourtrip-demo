export type Member = string
export type Currency = 'EUR' | 'BRL' | 'USD' | 'CVE'
export type Transaction = { id: string; title: string; cents: number; kind: 'income' | 'expense'; category: string; date: string; place?: string; updatedAt?: string }
export type Wallet = { currency: Currency; initialBudget?: number; record?: RouteRecord; transactions: Transaction[] }
export type Share = { member: Member; cents: number }
export type ExpenseDirect = { creator: boolean; revision: number; method: 'equal' | 'custom' }
export type Expense = { id: string; title: string; payer: Member; shares: Share[]; currency: Currency; date?: string; direct?: ExpenseDirect; payerConfirmed: boolean }
export type Settlement = { id: string; from: Member; to: Member; cents: number; currency: Currency; date?: string; recipientConfirmed: boolean }
export type Photo = { stop?: string; day?: string; country?: string; id: string; title: string; place: string; author: Member; date: string; url: string }
export type Ticket = { id: string; title: string; category: string; detail: string; url?: string; mime?: string }

export type RouteRecord = { id: string; updatedAt: string }
export type Stop = { title: string; note: string; query: string; mapUrl?: string; startTime?: string; endTime?: string; timeZone?: string; record?: RouteRecord }
export type TripDay = { record?: RouteRecord; date: string; city: string; countryCode?: string; timeZone?: string; travelers: Member[]; title: string; note: string; stops: Stop[] }
export type Trip = { title: string; region: string; members: Member[]; startDate: string; endDate: string; days: TripDay[] }
export type Booking = { id: string; title: string; kind: string; place: string; date: string; status: string; detail: string }
