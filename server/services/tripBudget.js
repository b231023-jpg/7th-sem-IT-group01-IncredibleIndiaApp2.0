const round = (value) => Math.round(value * 100) / 100;

/**
 * Balance and settlement maths for the group budget splitter.
 *
 * - Every expense is paid by one participant and split equally across the
 *   participants in `sharedWith` (or everyone when that list is empty).
 * - A balance is "paid − share": positive means the person is owed money.
 * - Settlements are produced with a greedy largest-debtor/largest-creditor
 *   match, so at most `participants − 1` transfers are needed.
 * References to participants that no longer exist are ignored.
 */
function computeBudget(trip) {
  const participants = (trip.participants || []).map((participant) => ({
    id: String(participant._id),
    name: participant.name,
    paid: 0,
    share: 0,
  }));
  const byId = new Map(participants.map((participant) => [participant.id, participant]));
  const expenses = (trip.expenses || []).map((expense) => ({
    id: String(expense._id),
    description: expense.description,
    amountINR: round(Number(expense.amountINR) || 0),
    paidBy: String(expense.paidBy),
    paidByName: byId.get(String(expense.paidBy))?.name || '',
    sharedWith: (expense.sharedWith || []).map(String),
  }));

  let totalSpent = 0;
  let ignoredExpenses = 0;

  for (const expense of expenses) {
    const payer = byId.get(expense.paidBy);
    const shared = (expense.sharedWith.length
      ? expense.sharedWith
      : participants.map((participant) => participant.id)
    ).filter((id) => byId.has(id));

    if (!payer || shared.length === 0 || expense.amountINR <= 0) {
      ignoredExpenses += 1;
      continue;
    }

    totalSpent = round(totalSpent + expense.amountINR);
    payer.paid = round(payer.paid + expense.amountINR);
    const each = expense.amountINR / shared.length;
    for (const id of shared) {
      const participant = byId.get(id);
      participant.share = round(participant.share + each);
    }
  }

  const balances = participants.map((participant) => ({
    id: participant.id,
    name: participant.name,
    paid: participant.paid,
    share: participant.share,
    balance: round(participant.paid - participant.share),
  }));

  const creditors = balances
    .filter((entry) => entry.balance > 0.004)
    .map((entry) => ({ ...entry, remaining: entry.balance }))
    .sort((a, b) => b.remaining - a.remaining);
  const debtors = balances
    .filter((entry) => entry.balance < -0.004)
    .map((entry) => ({ ...entry, remaining: -entry.balance }))
    .sort((a, b) => b.remaining - a.remaining);

  const settlements = [];
  let creditorIndex = 0;
  let debtorIndex = 0;
  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    const amount = round(Math.min(creditor.remaining, debtor.remaining));
    if (amount > 0.004) {
      settlements.push({
        from: debtor.name,
        fromId: debtor.id,
        to: creditor.name,
        toId: creditor.id,
        amountINR: amount,
      });
    }
    creditor.remaining = round(creditor.remaining - amount);
    debtor.remaining = round(debtor.remaining - amount);
    if (creditor.remaining <= 0.004) creditorIndex += 1;
    if (debtor.remaining <= 0.004) debtorIndex += 1;
  }

  return {
    participants,
    expenses,
    totalSpent,
    ignoredExpenses,
    balances,
    settlements,
  };
}

module.exports = { computeBudget, round };
