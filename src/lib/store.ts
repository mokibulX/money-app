"use client";

import { useEffect, useState } from 'react';

export type CategoryType = 
  | 'Salary' | 'Business' | 'Freelancing' | 'Investment' | 'Bonus' | 'Other'
  | 'Food' | 'Transport' | 'Shopping' | 'Entertainment' | 'Rent' | 'Electricity' | 'Internet' | 'Education' | 'Medical';

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: CategoryType;
  date: string;
  notes?: string;
}

export interface UserGoal {
  monthlyIncome: number;
  monthlyGoalSaving: number;
  currencySymbol: string;
}

const DEFAULT_GOAL: UserGoal = {
  monthlyIncome: 60000,
  monthlyGoalSaving: 15000,
  currencySymbol: '₹',
};

export function useFinanceStore() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goal, setGoal] = useState<UserGoal>(DEFAULT_GOAL);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedTransactions = localStorage.getItem('prospera_transactions');
    const savedGoal = localStorage.getItem('prospera_goal');
    
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
    if (savedGoal) setGoal(JSON.parse(savedGoal));
    setIsLoaded(true);
  }, []);

  const saveToStorage = (newTransactions: Transaction[]) => {
    setTransactions(newTransactions);
    localStorage.setItem('prospera_transactions', JSON.stringify(newTransactions));
  };

  const updateGoal = (newGoal: UserGoal) => {
    setGoal(newGoal);
    localStorage.setItem('prospera_goal', JSON.stringify(newGoal));
  };

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    saveToStorage([newTransaction, ...transactions]);
  };

  const deleteTransaction = (id: string) => {
    saveToStorage(transactions.filter(t => t.id !== id));
  };

  const currentMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalIncome = currentMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpenses = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  return {
    transactions,
    currentMonthTransactions,
    goal,
    totalIncome,
    totalExpenses,
    isLoaded,
    addTransaction,
    deleteTransaction,
    updateGoal,
  };
}