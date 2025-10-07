export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export function getInitials(name) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

const categoryMap = [
  { words: ['pizza', 'burger', 'chai', 'food', 'dinner', 'lunch', 'snack'], cat: 'Food' },
  { words: ['uber', 'ola', 'train', 'bus', 'fuel', 'cab', 'ride'], cat: 'Travel' },
  { words: ['movie', 'netflix', 'party', 'club', 'concert'], cat: 'Entertainment' },
  { words: ['rent', 'bill', 'electricity', 'wifi', 'gas'], cat: 'Utilities' },
  { words: ['gift', 'present', 'birthday', 'anniversary'], cat: 'Gifts' },
];

export function categorizeExpenseTitle(title) {
  if (!title) return 'Misc';
  const t = title.toLowerCase();
  for (const entry of categoryMap) {
    if (entry.words.some((w) => t.includes(w))) return entry.cat;
  }
  return 'Misc';
}

export function computeExpenseShares(expense) {
  const { amount, participants, splitType, splits } = expense;
  const shares = {};
  if (!participants || participants.length === 0) return shares;

  if (splitType === 'equal') {
    const perHead = amount / participants.length;
    for (const p of participants) shares[p] = perHead;
  } else if (splitType === 'percent') {
    const totalPercent = participants.reduce((acc, p) => acc + (splits[p] || 0), 0);
    for (const p of participants) {
      const pct = (splits[p] || 0) / (totalPercent || 100);
      shares[p] = amount * pct;
    }
  } else if (splitType === 'custom') {
    const total = participants.reduce((acc, p) => acc + (splits[p] || 0), 0);
    for (const p of participants) {
      const val = splits[p] || 0;
      const ratio = total > 0 ? val / total : 0;
      shares[p] = amount * ratio;
    }
  }
  return shares;
}

export function computeNetBalances(expenses, memberIds) {
  const net = Object.fromEntries(memberIds.map((id) => [id, 0]));
  for (const exp of expenses) {
    const shares = computeExpenseShares(exp);
    const { paidBy } = exp;
    for (const [participant, share] of Object.entries(shares)) {
      if (participant === paidBy) {
        // Payer's own share cancels out
        continue;
      }
      net[participant] -= share; // they owe
      net[paidBy] += share; // payer should receive
    }
  }
  // Round small cents
  for (const k of Object.keys(net)) net[k] = Math.round(net[k]);
  return net;
}

export function simplifyDebts(netBalances) {
  const creditors = [];
  const debtors = [];
  for (const [id, amount] of Object.entries(netBalances)) {
    if (amount > 0) creditors.push({ id, amount });
    else if (amount < 0) debtors.push({ id, amount: -amount });
  }
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const tx = [];
  let i = 0,
    j = 0;
  while (i < creditors.length && j < debtors.length) {
    const credit = creditors[i];
    const debt = debtors[j];
    const amount = Math.min(credit.amount, debt.amount);
    tx.push({ from: debt.id, to: credit.id, amount: Math.round(amount) });
    credit.amount -= amount;
    debt.amount -= amount;
    if (credit.amount <= 1) i++;
    if (debt.amount <= 1) j++;
  }
  return tx;
}

export function buildSummaryText(transactions, idToName) {
  if (!transactions.length) return 'All settled. ✅';
  const lines = transactions.map((t) => `${idToName[t.from]} owes ${idToName[t.to]} ${formatCurrency(t.amount)}`);
  return lines.join('\n');
}

export const MEME_URLS = [
  'https://i.imgur.com/4M7IWwP.jpeg',
  'https://i.imgur.com/VKZ7Z8w.jpeg',
  'https://i.imgur.com/n7fZg2F.jpeg',
];

export function parseVoiceInput(text, members) {
  // Example: "Add ₹200 chai bill by Raj"
  if (!text) return null;
  const amountMatch = text.replace(/,/g, '').match(/(?:₹|rs\.?\s*)?([0-9]+(?:\.[0-9]+)?)/i);
  const byMatch = text.match(/by\s+([A-Za-z]+)/i);
  const amount = amountMatch ? Number(amountMatch[1]) : null;
  const payerName = byMatch ? byMatch[1].toLowerCase() : null;
  const payer = members.find((m) => m.name.toLowerCase().startsWith(payerName || ''))?.id;
  return { amount, paidBy: payer };
}
