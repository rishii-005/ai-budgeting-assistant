import axios from 'axios';
import { createContext, useContext, useEffect, useState } from 'react';
import { sampleExpenses } from '../utils/sampleData.js';

const BudgetContext = createContext(null);

export const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Health', 'Education', 'Entertainment', 'Other'];

function getApiUrl(path = '/api/budget') {
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  return baseUrl ? `${baseUrl.replace(/\/$/, '')}${path}` : path;
}

function computeTotals(expenses, budgetGoal) {
  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const remaining = Number(budgetGoal || 0) - total;
  const byCategory = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + Number(expense.amount);
    return acc;
  }, {});

  return {
    total,
    remaining,
    byCategory,
    percentageUsed: budgetGoal ? Math.min(Math.round((total / budgetGoal) * 100), 999) : 0,
    isExceeded: budgetGoal > 0 && total > budgetGoal,
  };
}

export function BudgetProvider({ children }) {
  const [expenses, setExpenses] = useState(sampleExpenses);
  const [budgetGoal, setBudgetGoalState] = useState(25000);
  const [totals, setTotals] = useState(() => computeTotals(sampleExpenses, 25000));

  const applySnapshot = (payload) => {
    const nextExpenses = Array.isArray(payload?.expenses) ? payload.expenses : [];
    const nextGoal = Number(payload?.budgetGoal ?? 0);
    setExpenses(nextExpenses);
    setBudgetGoalState(nextGoal);
    setTotals(payload?.totals || computeTotals(nextExpenses, nextGoal));
  };

  useEffect(() => {
    let active = true;

    async function loadBudget() {
      try {
        const { data } = await axios.get(getApiUrl('/api/budget'));
        if (active) {
          applySnapshot(data);
        }
      } catch {
        if (active) {
          const fallbackTotals = computeTotals(sampleExpenses, 25000);
          setExpenses(sampleExpenses);
          setBudgetGoalState(25000);
          setTotals(fallbackTotals);
        }
      }
    }

    loadBudget();
    return () => {
      active = false;
    };
  }, []);

  const setBudgetGoal = async (value) => {
    const nextValue = Number(value) || 0;
    try {
      const { data } = await axios.put(getApiUrl('/api/budget-goal'), { budgetGoal: nextValue });
      applySnapshot(data);
    } catch {
      setBudgetGoalState(nextValue);
      setTotals((current) => ({ ...current, ...computeTotals(expenses, nextValue) }));
    }
  };

  const addExpense = async (expense) => {
    try {
      const { data } = await axios.post(getApiUrl('/api/expenses'), expense);
      applySnapshot(data);
    } catch {
      const fallbackExpense = {
        id: crypto.randomUUID(),
        title: expense.title,
        amount: Number(expense.amount),
        category: expense.category,
        date: expense.date,
      };
      const nextExpenses = [fallbackExpense, ...expenses];
      setExpenses(nextExpenses);
      setTotals(computeTotals(nextExpenses, budgetGoal));
    }
  };

  const deleteExpense = async (id) => {
    try {
      const { data } = await axios.delete(getApiUrl(`/api/expenses/${id}`));
      applySnapshot(data);
    } catch {
      const nextExpenses = expenses.filter((expense) => expense.id !== id);
      setExpenses(nextExpenses);
      setTotals(computeTotals(nextExpenses, budgetGoal));
    }
  };

  const resetSampleData = async () => {
    try {
      const { data } = await axios.post(getApiUrl('/api/reset-sample'));
      applySnapshot(data);
    } catch {
      setExpenses(sampleExpenses);
      setBudgetGoalState(25000);
      setTotals(computeTotals(sampleExpenses, 25000));
    }
  };

  const value = {
    expenses,
    budgetGoal,
    totals,
    categories,
    addExpense,
    deleteExpense,
    setBudgetGoal,
    resetSampleData,
  };

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export function useBudget() {
  return useContext(BudgetContext);
}
