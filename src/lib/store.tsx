
"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { LanguageCode } from './translations';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { doc, setDoc, collection, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
  userId: string;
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
  theme: 'system',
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
  addTransaction: (t: Omit<Transaction, 'id' | 'userId'>) => void;
  deleteTransaction: (id: string) => void;
  updateGoal: (newGoal: UserGoal) => void;
  setLanguage: (lang: LanguageCode) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useUser();
  const { firestore } = useFirestore();

  const userProfileQuery = useMemo(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: profileData, loading: profileLoading } = useDoc<UserGoal>(userProfileQuery);

  const transactionsQuery = useMemo(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users', user.uid, 'transactions'), orderBy('date', 'desc'));
  }, [firestore, user]);
  const { data: transactions = [], loading: transactionsLoading } = useCollection<Transaction>(transactionsQuery);

  const goal = useMemo(() => profileData || DEFAULT_GOAL, [profileData]);
  const isLoaded = !authLoading && (!user || (!profileLoading && !transactionsLoading));

  // Initialize profile if it doesn't exist
  useEffect(() => {
    if (user && !profileLoading && !profileData && firestore) {
      const docRef = doc(firestore, 'users', user.uid);
      setDoc(docRef, DEFAULT_GOAL, { merge: true }).catch(console.error);
    }
  }, [user, profileLoading, profileData, firestore]);

  // Theme Management Effect
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const applyTheme = () => {
      const theme = goal.settings?.theme || 'system';
      const root = window.document.documentElement;
      
      root.classList.remove('light', 'dark', 'theme-colorful');

      if (theme === 'system') {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.classList.add(isDark ? 'dark' : 'light');
        // System mode triggers the 'colorful' experience
        root.classList.add('theme-colorful');
      } else {
        root.classList.add(theme);
      }
    };

    applyTheme();

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (goal.settings?.theme === 'system') {
        applyTheme();
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [goal.settings?.theme]);

  const updateGoal = (newGoal: UserGoal) => {
    if (!firestore || !user) return;
    const docRef = doc(firestore, 'users', user.uid);
    setDoc(docRef, newGoal, { merge: true })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: newGoal,
        }));
      });
  };

  const setLanguage = (language: LanguageCode) => {
    updateGoal({ ...goal, language });
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    const updatedSettings = { ...goal.settings, ...newSettings };
    updateGoal({ ...goal, settings: updatedSettings });
  };

  const addTransaction = (t: Omit<Transaction, 'id' | 'userId'>) => {
    if (!firestore || !user) return;
    const id = Math.random().toString(36).substr(2, 9);
    const docRef = doc(firestore, 'users', user.uid, 'transactions', id);
    const transactionData = { ...t, id, userId: user.uid };
    
    setDoc(docRef, transactionData)
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'create',
          requestResourceData: transactionData,
        }));
      });
  };

  const deleteTransaction = (id: string) => {
    if (!firestore || !user) return;
    // Transaction deletion can be implemented if needed
  };

  const currentMonthTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  }, [transactions]);

  const totalIncome = useMemo(() => 
    currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0),
  [currentMonthTransactions]);

  const totalExpenses = useMemo(() => 
    currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0),
  [currentMonthTransactions]);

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
