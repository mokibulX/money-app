"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LanguageCode } from './translations';
import { useFirestore, useUser } from '@/firebase';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';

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
  createdAt?: string;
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
  activeMonth: string;
  currencySymbol: string;
  language: LanguageCode;
  settings: UserSettings;
}

type SyncStatus = 'signed-out' | 'syncing' | 'synced' | 'offline' | 'error';

const STORAGE_KEY = 'prospera-finance-v1';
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
  activeMonth: '',
  currencySymbol: 'Rs ',
  language: 'en',
  settings: DEFAULT_SETTINGS,
};

interface PersistedFinanceState {
  transactions: Transaction[];
  goal: UserGoal;
}

interface FinanceContextType {
  transactions: Transaction[];
  currentMonthTransactions: Transaction[];
  goal: UserGoal;
  totalIncome: number;
  totalExpenses: number;
  isLoaded: boolean;
  syncStatus: SyncStatus;
  addTransaction: (t: Omit<Transaction, 'id' | 'userId'>) => Promise<void>;
  updateTransaction: (id: string, t: Omit<Transaction, 'id' | 'userId'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  updateGoal: (newGoal: UserGoal) => Promise<void>;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  updateSettings: (settings: Partial<UserSettings>) => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

function normalizeGoal(goal?: Partial<UserGoal>): UserGoal {
  const currentMonth = new Date().toISOString().slice(0, 7);

  return {
    ...DEFAULT_GOAL,
    ...goal,
    activeMonth: goal?.activeMonth || currentMonth,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(goal?.settings || {}),
    },
  };
}

function loadState(): PersistedFinanceState {
  if (typeof window === 'undefined') {
    return { transactions: [], goal: DEFAULT_GOAL };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { transactions: [], goal: DEFAULT_GOAL };

    const parsed = JSON.parse(raw) as Partial<PersistedFinanceState>;
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      goal: normalizeGoal(parsed.goal),
    };
  } catch {
    return { transactions: [], goal: DEFAULT_GOAL };
  }
}

function persistState(transactions: Transaction[], goal: UserGoal) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions, goal }));
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useUser();
  const { firestore } = useFirestore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goal, setGoal] = useState<UserGoal>(DEFAULT_GOAL);
  const [isLoaded, setIsLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('signed-out');

  useEffect(() => {
    const state = loadState();
    setTransactions(state.transactions);
    setGoal(state.goal);
    setIsLoaded(!authLoading);
  }, [authLoading]);

  useEffect(() => {
    if (!isLoaded) return;
    persistState(transactions, goal);
  }, [goal, isLoaded, transactions]);

  useEffect(() => {
    if (authLoading) return;

    if (!user || !firestore) {
      setSyncStatus('signed-out');
      setIsLoaded(true);
      return;
    }

    setSyncStatus('syncing');
    const userDocRef = doc(firestore, 'users', user.uid);
    const transactionsQuery = query(
      collection(firestore, 'users', user.uid, 'transactions'),
      orderBy('date', 'desc')
    );

    const unsubscribeProfile = onSnapshot(
      userDocRef,
      (snapshot) => {
        const cloudGoal = snapshot.exists() ? normalizeGoal(snapshot.data() as Partial<UserGoal>) : DEFAULT_GOAL;
        setGoal(cloudGoal);
        setIsLoaded(true);
        setSyncStatus('synced');

        if (!snapshot.exists()) {
          setDoc(userDocRef, DEFAULT_GOAL, { merge: true }).catch(() => setSyncStatus('error'));
        }
      },
      () => {
        setSyncStatus('error');
        setIsLoaded(true);
      }
    );

    const unsubscribeTransactions = onSnapshot(
      transactionsQuery,
      (snapshot) => {
        const cloudTransactions = snapshot.docs.map((item) => ({
          ...(item.data() as Omit<Transaction, 'id'>),
          id: item.id,
        })) as Transaction[];

        setTransactions(cloudTransactions);
        setSyncStatus('synced');
      },
      () => {
        setSyncStatus('error');
        setIsLoaded(true);
      }
    );

    return () => {
      unsubscribeProfile();
      unsubscribeTransactions();
    };
  }, [authLoading, firestore, user]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = window.document.documentElement;
    const theme = goal.settings?.theme || 'dark';

    const applyThemeClasses = () => {
      root.classList.remove('light', 'dark', 'theme-colorful');
      root.classList.add(theme === 'light' ? 'light' : 'dark');
      root.classList.add('theme-colorful');
    };

    applyThemeClasses();
  }, [goal.settings?.theme]);

  const updateGoal = async (newGoal: UserGoal) => {
    const normalizedGoal = normalizeGoal(newGoal);
    setGoal(normalizedGoal);

    if (!user || !firestore) return;

    try {
      await setDoc(doc(firestore, 'users', user.uid), normalizedGoal, { merge: true });
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  };

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    await updateGoal({
      ...goal,
      settings: { ...goal.settings, ...newSettings },
    });
  };

  const setLanguage = async (language: LanguageCode) => {
    await updateGoal({ ...goal, language });
  };

  const addTransaction = async (t: Omit<Transaction, 'id' | 'userId'>) => {
    const localTransaction: Transaction = {
      ...t,
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}`,
      userId: user?.uid || 'local-device',
      createdAt: new Date().toISOString(),
    };

    setTransactions(current => [localTransaction, ...current].sort((a, b) => b.date.localeCompare(a.date)));

    if (!user || !firestore) return;

    try {
      await addDoc(collection(firestore, 'users', user.uid, 'transactions'), {
        ...t,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  };

  const updateTransaction = async (id: string, t: Omit<Transaction, 'id' | 'userId'>) => {
    setTransactions(current => current
      .map(transaction => transaction.id === id ? {
        ...transaction,
        ...t,
        userId: user?.uid || transaction.userId,
      } : transaction)
      .sort((a, b) => b.date.localeCompare(a.date)));

    if (!user || !firestore) return;

    try {
      await setDoc(doc(firestore, 'users', user.uid, 'transactions', id), {
        ...t,
        userId: user.uid,
      }, { merge: true });
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  };

  const deleteTransaction = async (id: string) => {
    setTransactions(current => current.filter(transaction => transaction.id !== id));

    if (!user || !firestore) return;

    try {
      await deleteDoc(doc(firestore, 'users', user.uid, 'transactions', id));
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  };

  const currentMonthTransactions = useMemo(() => {
    const activeMonth = goal.activeMonth || new Date().toISOString().slice(0, 7);
    return transactions.filter(t => t.date?.startsWith(activeMonth));
  }, [goal.activeMonth, transactions]);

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
      syncStatus,
      addTransaction,
      updateTransaction,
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
