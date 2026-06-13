"use client";

import { useState } from 'react';
import { CategoryType, Transaction, useFinance } from '@/lib/store';
import {
  ArrowUpRight, Utensils, Car, ShoppingBag,
  Gamepad2, Home, Zap, Globe, GraduationCap, Stethoscope, Briefcase,
  Wallet, TrendingUp, HelpCircle, History, Pencil, Trash2, X, Save
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const categoryIcons: Record<string, any> = {
  Food: Utensils,
  Transport: Car,
  Shopping: ShoppingBag,
  Entertainment: Gamepad2,
  Rent: Home,
  Electricity: Zap,
  Internet: Globe,
  Education: GraduationCap,
  Medical: Stethoscope,
  Salary: Briefcase,
  Business: Wallet,
  Freelancing: TrendingUp,
  Investment: ArrowUpRight,
  Bonus: Zap,
  Other: HelpCircle,
};

const incomeCategories: CategoryType[] = ['Salary', 'Business', 'Freelancing', 'Investment', 'Bonus', 'Other'];
const expenseCategories: CategoryType[] = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Rent', 'Electricity', 'Internet', 'Education', 'Medical', 'Other'];

interface TransactionListProps {
  transactions: Transaction[];
  editable?: boolean;
}

export function TransactionList({ transactions, editable = false }: TransactionListProps) {
  const { goal, updateTransaction, deleteTransaction } = useFinance();
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryType>('Food');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');

  const startEdit = (transaction: Transaction) => {
    setEditing(transaction);
    setType(transaction.type);
    setAmount(transaction.amount.toString());
    setCategory(transaction.category);
    setDate(transaction.date);
    setNotes(transaction.notes || '');
  };

  const saveEdit = async () => {
    if (!editing) return;
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount < 1) return;

    await updateTransaction(editing.id, {
      amount: numericAmount,
      type,
      category,
      date,
      notes,
      createdAt: editing.createdAt,
    });
    setEditing(null);
  };

  const removeTransaction = async (transaction: Transaction) => {
    const ok = window.confirm(`Delete ${transaction.category} ${goal.currencySymbol}${transaction.amount.toLocaleString()}?`);
    if (!ok) return;
    await deleteTransaction(transaction.id);
  };

  if (transactions.length === 0) {
    return (
      <div className="glass rounded-3xl p-8 flex flex-col items-center text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
          <History className="w-8 h-8 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="font-headline font-bold text-foreground">No transactions yet</p>
          <p className="text-sm text-muted-foreground">Start adding your income or expenses.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction) => {
        const Icon = categoryIcons[transaction.category] || HelpCircle;
        const isExpense = transaction.type === 'expense';

        return (
          <div
            key={transaction.id}
            className="glass p-4 rounded-2xl flex items-center justify-between gap-3 group hover:bg-white/5 transition-all duration-300"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shrink-0",
                isExpense ? "bg-red-500/10" : "bg-green-500/10"
              )}>
                <Icon className={cn("w-6 h-6", isExpense ? "text-red-400" : "text-green-400")} />
              </div>
              <div className="min-w-0">
                <h4 className="font-headline font-bold text-foreground text-sm">{transaction.category}</h4>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
                  {transaction.date ? format(new Date(transaction.date), 'MMM dd, yyyy') : 'N/A'}
                </p>
                {transaction.notes && (
                  <p className="text-[10px] text-muted-foreground truncate max-w-[150px]">{transaction.notes}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <p className={cn(
                "text-base font-headline font-bold tracking-tight whitespace-nowrap",
                isExpense ? "text-foreground" : "text-accent"
              )}>
                {isExpense ? '-' : '+'} {goal.currencySymbol}{transaction.amount.toLocaleString()}
              </p>

              {editable && (
                <div className="flex gap-1">
                  <button
                    onClick={() => startEdit(transaction)}
                    className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center active:scale-95"
                    aria-label="Edit transaction"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => removeTransaction(transaction)}
                    className="w-9 h-9 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center active:scale-95"
                    aria-label="Delete transaction"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {editing && (
        <div className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="glass-darker w-full max-w-md rounded-3xl p-5 space-y-4 border border-border">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-xl font-bold text-foreground">Edit Transaction</h3>
              <button onClick={() => setEditing(null)} className="w-10 h-10 rounded-xl bg-muted/40 flex items-center justify-center">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted/40 p-1">
              <button
                type="button"
                onClick={() => { setType('expense'); setCategory('Food'); }}
                className={cn("rounded-xl py-3 text-sm font-bold", type === 'expense' ? 'bg-red-500 text-white' : 'text-muted-foreground')}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => { setType('income'); setCategory('Salary'); }}
                className={cn("rounded-xl py-3 text-sm font-bold", type === 'income' ? 'bg-accent text-background' : 'text-muted-foreground')}
              >
                Income
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="h-12 w-full rounded-xl border border-border bg-background/70 px-4 text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Category</label>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as CategoryType)}
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-foreground"
              >
                {(type === 'income' ? incomeCategories : expenseCategories).map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Date</label>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="h-12 w-full rounded-xl border border-border bg-background/70 px-4 text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Notes</label>
              <input
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="h-12 w-full rounded-xl border border-border bg-background/70 px-4 text-foreground"
              />
            </div>

            <button
              onClick={saveEdit}
              className="w-full h-14 rounded-2xl gradient-primary text-background font-black inline-flex items-center justify-center gap-2 active:scale-95"
            >
              <Save className="w-5 h-5" /> Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
