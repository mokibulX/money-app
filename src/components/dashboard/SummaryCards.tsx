
"use client";

import { useFinance } from '@/lib/store';
import { Wallet, TrendingUp, TrendingDown, Target, Zap } from 'lucide-react';
import { differenceInDays, endOfMonth, startOfToday } from 'date-fns';
import { translations } from '@/lib/translations';

export function SummaryCards() {
  const { goal, totalExpenses, totalIncome } = useFinance();
  
  const today = startOfToday();
  const lastDay = endOfMonth(today);
  const remainingDays = Math.max(1, differenceInDays(lastDay, today) + 1);

  const balance = totalIncome - totalExpenses;
  const availableForMonth = goal.monthlyIncome - goal.monthlyGoalSaving;
  const remainingBudget = availableForMonth - totalExpenses;
  const dailySafeLimit = Math.max(0, remainingBudget / remainingDays);

  const t = translations[goal.language || 'en'];

  const cards = [
    {
      label: t.totalBalance,
      value: balance,
      icon: Wallet,
      color: 'primary',
      bg: 'bg-primary/10'
    },
    {
      label: t.dailyLimit,
      value: dailySafeLimit,
      icon: Zap,
      color: 'yellow',
      bg: 'bg-yellow-500/10',
      highlight: true
    },
    {
      label: t.remainingBudget,
      value: remainingBudget,
      icon: Target,
      color: 'accent',
      bg: 'bg-accent/10'
    },
    {
      label: t.monthlyExpenses,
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
          className={`glass p-4 rounded-3xl space-y-3 card-shine transition-all duration-300 hover:-translate-y-1 border-t ${card.highlight ? 'border-yellow-500/30 ring-1 ring-yellow-500/10' : 'border-white/5'}`}
        >
          <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
            <card.icon className={`w-5 h-5 ${card.color === 'primary' ? 'text-primary' : card.color === 'accent' ? 'text-accent' : 'text-' + card.color + '-400'}`} />
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{card.label}</p>
            <p className={`text-lg font-headline font-bold ${card.highlight ? 'text-yellow-400' : ''}`}>
              {goal.currencySymbol}{Math.floor(card.value).toLocaleString()}
              {card.value < 0 && <span className="text-[10px] ml-1 text-red-400 opacity-80 block">{t.overBudget}</span>}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
