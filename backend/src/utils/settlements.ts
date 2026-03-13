export interface BalanceEntry {
  userId: string
  name: string
  balance: number
}

export interface SettlementSuggestion {
  fromUserId: string
  from: string
  toUserId: string
  to: string
  amount: number
}

export function optimizeSettlements(entries: BalanceEntry[]) {
  const creditors = entries
    .filter((entry) => entry.balance > 0.009)
    .map((entry) => ({ ...entry }))
    .sort((a, b) => b.balance - a.balance)

  const debtors = entries
    .filter((entry) => entry.balance < -0.009)
    .map((entry) => ({ ...entry, balance: Math.abs(entry.balance) }))
    .sort((a, b) => b.balance - a.balance)

  const settlements: SettlementSuggestion[] = []
  let creditorIndex = 0
  let debtorIndex = 0

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex]
    const debtor = debtors[debtorIndex]
    const amount = Number(Math.min(creditor.balance, debtor.balance).toFixed(2))

    settlements.push({
      fromUserId: debtor.userId,
      from: debtor.name,
      toUserId: creditor.userId,
      to: creditor.name,
      amount,
    })

    creditor.balance = Number((creditor.balance - amount).toFixed(2))
    debtor.balance = Number((debtor.balance - amount).toFixed(2))

    if (creditor.balance <= 0.009) {
      creditorIndex += 1
    }

    if (debtor.balance <= 0.009) {
      debtorIndex += 1
    }
  }

  return settlements
}
