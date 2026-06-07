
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

export interface UserSettings {
  notificationsEnabled: boolean;
  dailyReminder: boolean;
  privacyMode: boolean;
  biometricEnabled: boolean;
  theme: 'dark' | 'light' | 'system';
}

export interface UserGoal {
  monthlyIncome: number;
  monthlyGoalSaving: number;
  currencySymbol: string;
  language: LanguageCode;
  settings: UserSettings;
}

const DEFAULT_SETTINGS: UserSettings = {
  notificationsEnabled: true,
  dailyReminder: false,
  privacyMode: false,
  biometricEnabled: false,
  theme: 'dark',
};

const DEFAULT_GOAL: UserGoal = {
  monthlyIncome: 60000,
  monthlyGoalSaving: 15000,
  currencySymbol: '₹',
  language: 'en',
  settings: DEFAULT_SETTINGS,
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
  updateSettings: (settings: Partial<UserSettings>) => void;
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
      setGoal({ ...DEFAULT_GOAL, ...parsed, settings: { ...DEFAULT_SETTINGS, ...parsed.settings } });
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    // Apply theme
    const theme = goal.settings.theme;
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', systemTheme === 'dark');
    }
  }, [goal.settings.theme]);

  const saveTransactions = (newTransactions: Transaction[]) => {
    setTransactions(newTransactions);
    localStorage.setItem('prospera_transactions', JSON.stringify(newTransactions));
  };

  const updateGoal = (newGoal: UserGoal) => {
    setGoal(newGoal);
    localStorage.setItem('prospera_goal', JSON.stringify(newGoal));
  };

  const setLanguage = (language: LanguageCode) => {
    updateGoal({ ...goal, language });
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    updateGoal({ ...goal, settings: { ...goal.settings, ...newSettings } });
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
      updateSettings,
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

export function useFinanceStore() {
  return useFinance();
}
