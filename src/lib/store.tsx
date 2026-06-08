"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { LanguageCode } from './translations';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  serverTimestamp
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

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
  createdAt?: any;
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
  const { user } = useUser();
  const { firestore } = useFirestore();

  const userDocRef = useMemo(() => user && firestore ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const transactionsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'transactions'), orderBy('date', 'desc'));
  }, [user, firestore]);

  const { data: profileData, loading: profileLoading } = useDoc<any>(userDocRef);
  const { data: transactionsData, loading: transactionsLoading } = useCollection<any>(transactionsQuery);

  const isLoaded = !profileLoading && !transactionsLoading;

  const transactions = useMemo(() => {
    return (transactionsData || []).map(t => ({
      ...t,
      id: t.id
    })) as Transaction[];
  }, [transactionsData]);

  const goal = useMemo(() => {
    if (!profileData) return DEFAULT_GOAL;
    return {
      ...DEFAULT_GOAL,
      ...profileData,
      settings: { ...DEFAULT_SETTINGS, ...profileData.settings }
    } as UserGoal;
  }, [profileData]);

  // Enhanced Theme Logic for "Colorful System Mode"
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = window.document.documentElement;
    const theme = goal.settings?.theme || 'system';

    const applyThemeClasses = (isSystemDark: boolean) => {
      // Remove all theme classes first
      root.classList.remove('light', 'dark', 'theme-colorful');
      
      if (theme === 'system') {
        // System Mode is now "Colorful" by default - follows dark/light but adds vibrancy
        root.classList.add(isSystemDark ? 'dark' : 'light');
        root.classList.add('theme-colorful'); 
      } else {
        root.classList.add(theme);
        // Also apply colorful accents to manual modes for extra pop
        root.classList.add('theme-colorful');
      }
    };

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    applyThemeClasses(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => applyThemeClasses(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [goal.settings?.theme]);

  const updateGoal = (newGoal: UserGoal) => {
    if (!userDocRef) return;
    setDoc(userDocRef, newGoal, { merge: true })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: userDocRef.path,
          operation: 'write',
          requestResourceData: newGoal,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    const updatedSettings = { ...goal.settings, ...newSettings };
    updateGoal({ ...goal, settings: updatedSettings });
  };

  const setLanguage = (language: LanguageCode) => {
    updateGoal({ ...goal, language });
  };

  const addTransaction = (t: Omit<Transaction, 'id' | 'userId'>) => {
    if (!user || !firestore) return;
    const colRef = collection(firestore, 'users', user.uid, 'transactions');
    const data = { ...t, userId: user.uid, createdAt: serverTimestamp() };
    
    addDoc(colRef, data)
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const deleteTransaction = (id: string) => {
    if (!user || !firestore) return;
    const docRef = doc(firestore, 'users', user.uid, 'transactions', id);
    deleteDoc(docRef)
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const currentMonthTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  }, [transactions]);

  const totalIncome = useMemo(() => 
    currentMonthTransactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0),
  [currentMonthTransactions]);

  const totalExpenses = useMemo(() => 
    currentMonthTransactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0),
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
  if (context === undefined) throw new Error('useFinance must be used within FinanceProvider');
  return context;
}

export function useFinanceStore() { return useFinance(); }
