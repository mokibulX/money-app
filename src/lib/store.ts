
"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { LanguageCode } from './translations';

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
  language: LanguageCode;
}

const DEFAULT_GOAL: UserGoal = {
  monthlyIncome: 60000,
  monthlyGoalSaving: 15000,
  currencySymbol: '₹',
  language: 'en',
};

interface FinanceContextType {
  transactions: Transaction[];
  currentMonthTransactions: Transaction[];
  goal: UserGoal;
  totalIncome: number;
  totalExpenses: number;
  isLoaded: boolean;
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  updateGoal: (newGoal: UserGoal) => void;
  setLanguage: (lang: LanguageCode) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goal, setGoal] = useState<UserGoal>(DEFAULT_GOAL);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedTransactions = localStorage.getItem('prospera_transactions');
    const savedGoal = localStorage.getItem('prospera_goal');
    
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
    if (savedGoal) {
      const parsed = JSON.parse(savedGoal);
      setGoal({ ...DEFAULT_GOAL, ...parsed });
    }
    setIsLoaded(true);
  }, []);

  const saveTransactions = (newTransactions: Transaction[]) => {
    setTransactions(newTransactions);
    localStorage.setItem('prospera_transactions', JSON.stringify(newTransactions));
  };

  const updateGoal = (newGoal: UserGoal) => {
    setGoal(newGoal);
    localStorage.setItem('prospera_goal', JSON.stringify(newGoal));
  };

  const setLanguage = (language: LanguageCode) => {
    const newGoal = { ...goal, language };
    updateGoal(newGoal);
  };

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    saveTransactions([newTransaction, ...transactions]);
  };

  const deleteTransaction = (id: string) => {
    saveTransactions(transactions.filter(t => t.id !== id));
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

  return (
    <FinanceContext.Provider value={{
      transactions,
      currentMonthTransactions,
      goal,
      totalIncome,
      totalExpenses,
      isLoaded,
      addTransaction,
      deleteTransaction,
      updateGoal,
      setLanguage,
    }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}

// Keeping the old hook for backward compatibility during transition if needed
export function useFinanceStore() {
  return useFinance();
}
