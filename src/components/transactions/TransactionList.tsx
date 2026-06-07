
"use client";

import { Transaction } from '@/lib/store';
import { 
  ArrowUpRight, ArrowDownLeft, Utensils, Car, ShoppingBag, 
  Gamepad2, Home, Zap, Globe, GraduationCap, Stethoscope, Briefcase, 
  Wallet, TrendingUp, HelpCircle, History 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const categoryIcons: Record<string, any> = {
  'Food': Utensils,
  'Transport': Car,
  'Shopping': ShoppingBag,
  'Entertainment': Gamepad2,
  'Rent': Home,
  'Electricity': Zap,
  'Internet': Globe,
  'Education': GraduationCap,
  'Medical': Stethoscope,
  'Salary': Briefcase,
  'Business': Wallet,
  'Freelancing': TrendingUp,
  'Investment': ArrowUpRight,
  'Bonus': Zap,
  'Other': HelpCircle,
};

interface TransactionListProps {
  transactions: Transaction[];
}

export function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="glass rounded-3xl p-8 flex flex-col items-center text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
          <History className="w-8 h-8 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="font-headline font-bold text-white">No transactions yet</p>
          <p className="text-sm text-muted-foreground">Start adding your income or expenses.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((t) => {
        const Icon = categoryIcons[t.category] || HelpCircle;
        const isExpense = t.type === 'expense';

        return (
          <div 
            key={t.id} 
            className="glass p-4 rounded-2xl flex items-center justify-between group hover:bg-white/5 transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
                isExpense ? "bg-red-500/10" : "bg-green-500/10"
              )}>
                <Icon className={cn("w-6 h-6", isExpense ? "text-red-400" : "text-green-400")} />
              </div>
              <div>
                <h4 className="font-headline font-bold text-white text-sm">{t.category}</h4>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">
                  {t.date ? format(new Date(t.date), 'MMM dd, yyyy') : 'N/A'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className={cn(
                "text-base font-headline font-bold tracking-tight",
                isExpense ? "text-white" : "text-accent"
              )}>
                {isExpense ? '-' : '+'} ₹{t.amount.toLocaleString()}
              </p>
              {t.notes && (
                <p className="text-[10px] text-muted-foreground truncate max-w-[100px]">{t.notes}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
