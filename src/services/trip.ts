import type { Booking, Currency, Expense, Member, Photo, Settlement, Ticket, Wallet } from '../types/trip'

export type TripState = { wallets: Record<Member, Wallet>; photos: Photo[]; tickets: Ticket[]; bookings: Booking[]; expenses: Expense[]; settlements: Settlement[] }
export function emptyTripState(members: Member[]): TripState {
  return {
    wallets: Object.fromEntries(members.map(member => [member, { currency: 'EUR', transactions: [] }])),
    photos: [], tickets: [], bookings: [], expenses: [], settlements: [],
  }
}
export function splitBalances({ expenses, settlements }: Pick<TripState, 'expenses' | 'settlements'>, currency: Currency, members: Member[]) {
  const balances: Record<Member, number> = Object.fromEntries(members.map(member => [member, 0]))
  for (const expense of expenses.filter(item => item.currency === currency && item.payerConfirmed)) {
    for (const share of expense.shares) {
      balances[share.member] -= share.cents
      balances[expense.payer] += share.cents
    }
  }
  for (const settlement of settlements.filter(item => item.currency === currency && item.recipientConfirmed)) {
    balances[settlement.from] += settlement.cents
    balances[settlement.to] -= settlement.cents
  }
  return balances
}

export function walletTotals(wallet: Wallet, asOf?: string) {
  const transactions = asOf ? wallet.transactions.filter(item => item.date <= asOf) : wallet.transactions
  const income = (wallet.initialBudget ?? 0) + transactions.filter(item => item.kind === 'income').reduce((sum, item) => sum + item.cents, 0)
  const spent = transactions.filter(item => item.kind === 'expense').reduce((sum, item) => sum + item.cents, 0)
  return { income, spent, balance: income - spent }
}
