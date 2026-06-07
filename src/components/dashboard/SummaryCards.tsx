"use client";

import { useFinanceStore } from '@/lib/store';
import { Wallet, TrendingUp, TrendingDown, Target } from 'lucide-react';

export function SummaryCards() {
  const { goal, totalExpenses, totalIncome } = useFinanceStore();
  const balance = totalIncome - totalExpenses;
  const remainingBudget = goal.monthlyIncome - goal.monthlyGoalSaving - totalExpenses;

  const cards = [
    {
      label: 'Total Balance',
      value: balance,
      icon: Wallet,
      color: 'primary',
      bg: 'bg-primary/10'
    },
    {
      label: 'Remaining Budget',
      value: remainingBudget,
      icon: Target,
      color: 'accent',
      bg: 'bg-accent/10'
    },
    {
      label: 'Monthly Income',
      value: totalIncome,
      icon: TrendingUp,
      color: 'green',
      bg: 'bg-green-500/10'
    },
    {
      label: 'Monthly Expenses',
      value: totalExpenses,
      icon: TrendingDown,
      color: 'red',
      bg: 'bg-red-500/10'
    }
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {cards.map((card, i) => (
        <div 
          key={i} 
          className="glass p-4 rounded-2xl space-y-3 card-shine transition-all duration-300 hover:-translate-y-1"
        >
          <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
            <card.icon className={`w-5 h-5 text-${card.color === 'primary' ? 'primary' : card.color === 'accent' ? 'accent' : card.color + '-400'}`} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">{card.label}</p>
            <p className="text-lg font-headline font-bold">
              {goal.currencySymbol}{Math.abs(card.value).toLocaleString()}
              {card.value < 0 && <span className="text-xs ml-1 text-red-400 opacity-80">(Over)</span>}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}