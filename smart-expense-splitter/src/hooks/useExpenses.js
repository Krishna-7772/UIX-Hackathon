import { useMemo, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { initialExpenses, members as defaultMembers } from '../data/sampleData';
import { computeNetBalances, simplifyDebts, categorizeExpenseTitle } from '../utils/split';

export function useExpenses() {
  const [members, setMembers] = useLocalStorage('ses_members', defaultMembers);
  const [expenses, setExpenses] = useLocalStorage('ses_expenses', initialExpenses);
  const [karma, setKarma] = useLocalStorage(
    'ses_karma',
    Object.fromEntries(defaultMembers.map((m) => [m.id, m.karma || 0]))
  );

  const idToName = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m.name])), [members]);

  const memberIds = useMemo(() => members.map((m) => m.id), [members]);

  const netBalances = useMemo(() => computeNetBalances(expenses, memberIds), [expenses, memberIds]);
  const transactions = useMemo(() => simplifyDebts(netBalances), [netBalances]);

  function addExpense(exp) {
    const withCategory = { ...exp, id: crypto.randomUUID(), category: exp.category || categorizeExpenseTitle(exp.title), createdAt: Date.now() };
    setExpenses((prev) => [withCategory, ...prev]);
  }

  function removeExpense(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  function awardKarma({ from, to, amount }) {
    // Simple: payer (to) gets +2, payer-friendly debtor gets +1 if amount >= 1
    setKarma((prev) => ({
      ...prev,
      [to]: (prev[to] || 0) + 2,
      [from]: (prev[from] || 0) + 1,
    }));
  }

  function settleTransaction(tx) {
    // Add a synthetic negative/positive expense to settle
    // We reflect a payment event without changing original expenses: create a settlement expense where debtor pays payer
    const settlement = {
      id: crypto.randomUUID(),
      title: 'Settlement',
      amount: tx.amount,
      paidBy: tx.from, // debtor pays
      participants: [tx.from, tx.to],
      splitType: 'custom',
      splits: { [tx.from]: tx.amount, [tx.to]: 0 },
      category: 'Settlement',
      createdAt: Date.now(),
    };
    setExpenses((prev) => [settlement, ...prev]);
    awardKarma(tx);
  }

  function resetAll() {
    setExpenses(initialExpenses);
    setKarma(Object.fromEntries(members.map((m) => [m.id, m.karma || 0])));
  }

  return {
    members,
    setMembers,
    expenses,
    addExpense,
    removeExpense,
    transactions,
    netBalances,
    idToName,
    karma,
    settleTransaction,
    resetAll,
  };
}
