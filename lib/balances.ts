import type { Group } from '@/types/common'

// Net balances for the current user across transactions, from each group they're in.
// Shared by the profile and groups summaries. Settle-ups pay off a group's simplified
// debts, often to someone you never shared an expense with, so only the net within a
// group says what's still owed. Netting each pair of people across groups doesn't.
export function computeBalances(
  currentUserId: string,
  transactions: Group['transactions']
): Balances {
  // Whole cents, so settled groups come out at exactly zero
  const byGroup: Record<string, number> = {}

  for (const txn of transactions) {
    const { groupId, paidById, splits } = txn

    for (const split of splits) {
      if (split.userId === paidById) continue // payer's own share isn't a debt

      const cents = Math.round(Number(split.amount) * 100)

      if (paidById === currentUserId) {
        // split.userId owes me `amount` (or, for a settlement recorded as
        // a reverse entry, this cancels what I previously owed them).
        byGroup[groupId] = (byGroup[groupId] ?? 0) + cents
      } else if (split.userId === currentUserId) {
        // I owe paidById `amount` (or this cancels what they owed me).
        byGroup[groupId] = (byGroup[groupId] ?? 0) - cents
      }
    }
  }

  let owedToYou = 0
  let youOwe = 0
  for (const cents of Object.values(byGroup)) {
    if (cents > 0) owedToYou += cents
    else youOwe -= cents
  }

  return {
    net: (owedToYou - youOwe) / 100,
    owedToYou: owedToYou / 100,
    youOwe: youOwe / 100,
  }
}
export interface Balances {
  net: number
  owedToYou: number
  youOwe: number
}

export function computeBalancesByCurrency(
  currentUserId: string,
  transactions: Group['transactions']
): Record<string, Balances> {
  const byCurrency: Record<string, Group['transactions']> = {}
  for (const txn of transactions) {
    const currency = txn.group.currency
    ;(byCurrency[currency] ??= []).push(txn)
  }

  const result: Record<string, Balances> = {}
  for (const [currency, txns] of Object.entries(byCurrency)) {
    result[currency] = computeBalances(currentUserId, txns)
  }
  return result
}

// Net position of every member within one group: what they paid minus their shares.
// Positive = the group owes them, negative = they owe the group.
export function computeGroupMemberBalances(
  members: { id: string; name: string }[],
  transactions: {
    amount: number
    paidBy: { id: string }
    splits: { userId: string; amount: number }[]
  }[]
) {
  const balances = new Map<string, number>()
  for (const member of members) balances.set(member.id, 0)

  for (const tx of transactions) {
    // Payer is credited the full amount they fronted
    balances.set(tx.paidBy.id, (balances.get(tx.paidBy.id) ?? 0) + Number(tx.amount))
    // Each split participant is debited their share
    for (const split of tx.splits) {
      balances.set(split.userId, (balances.get(split.userId) ?? 0) - Number(split.amount))
    }
  }

  return members.map(member => ({
    id: member.id,
    name: member.name,
    balance: Math.round((balances.get(member.id) ?? 0) * 100) / 100,
  }))
}
