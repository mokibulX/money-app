"use client";

import { useState } from 'react';
import { differenceInDays, endOfMonth, format, getDate, startOfMonth, startOfToday } from 'date-fns';
import { Eye, EyeOff, Target, TrendingDown, Wallet, Zap } from 'lucide-react';
import { useFinance } from '@/lib/store';
import { translations } from '@/lib/translations';
import { cn } from '@/lib/utils';

export function SummaryCards() {
  const { goal, totalExpenses } = useFinance();
  const [showOverride, setShowOverride] = useState(false);

  const today = startOfToday();
  const currentMonth = format(today, 'yyyy-MM');
  const selectedMonth = goal.activeMonth || currentMonth;
  const selectedDate = new Date(`${selectedMonth}-01T00:00:00`);
  const monthStart = startOfMonth(selectedDate);
  const lastDay = endOfMonth(selectedDate);
  const daysInMonth = getDate(lastDay);
  const referenceDay = selectedMonth < currentMonth ? lastDay : selectedMonth > currentMonth ? monthStart : today;
  const elapsedDays = Math.max(1, differenceInDays(referenceDay, monthStart) + 1);
  const remainingDays = Math.max(1, differenceInDays(lastDay, referenceDay) + 1);

  const plannedMonthlySpend = Math.max(0, goal.monthlyIncome - goal.monthlyGoalSaving);
  const averageDailyLimit = plannedMonthlySpend / daysInMonth;
  const plannedSpendTillToday = averageDailyLimit * elapsedDays;
  const dailySafeLimit = Math.max(0, (plannedMonthlySpend - totalExpenses) / remainingDays);
  const remainingBudget = plannedMonthlySpend - totalExpenses;
  const spendingBalance = plannedSpendTillToday - totalExpenses;

  const t = translations[goal.language || 'en'];
  const isPrivacyMode = goal.settings.privacyMode && !showOverride;

  const cards = [
    {
      label: 'Monthly Spend Limit',
      value: plannedMonthlySpend,
      icon: Wallet,
      color: 'primary',
      bg: 'bg-primary/10',
    },
    {
      label: 'Daily Average',
      value: averageDailyLimit,
      icon: Zap,
      color: 'yellow',
      bg: 'bg-yellow-500/10',
      highlight: true,
      hint: `Safe today: ${goal.currencySymbol}${Math.floor(dailySafeLimit).toLocaleString()}`,
    },
    {
      label: 'Limit Balance',
      value: spendingBalance,
      icon: Target,
      color: spendingBalance >= 0 ? 'accent' : 'red',
      bg: spendingBalance >= 0 ? 'bg-accent/10' : 'bg-red-500/10',
      hint: spendingBalance >= 0 ? 'Under planned limit' : 'Over planned limit',
    },
    {
      label: t.monthlyExpenses,
      value: totalExpenses,
      icon: TrendingDown,
      color: 'red',
      bg: 'bg-red-500/10',
    },
  ];

  return (
    <div className="relative space-y-4">
      {goal.settings.privacyMode && (
        <button
          onClick={() => setShowOverride(!showOverride)}
          className="absolute -top-6 right-0 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors z-20"
        >
          {showOverride ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          {showOverride ? 'Hide Sensitive' : 'Show Sensitive'}
        </button>
      )}

      <div className={cn(
        "glass rounded-3xl p-5 border",
        spendingBalance >= 0 ? "border-accent/20" : "border-red-500/30"
      )}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">Today Limit Status</p>
            <h3 className={cn(
              "text-2xl font-headline font-black mt-1",
              spendingBalance >= 0 ? "text-accent" : "text-red-400"
            )}>
              {spendingBalance >= 0 ? '+' : '-'}{goal.currencySymbol}{Math.abs(Math.floor(spendingBalance)).toLocaleString()}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">Per Day Can Spend</p>
            <p className="text-xl font-headline font-bold text-foreground">
              {goal.currencySymbol}{Math.floor(dailySafeLimit).toLocaleString()}
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
          {format(monthStart, 'MMMM yyyy')}: Income {goal.currencySymbol}{goal.monthlyIncome.toLocaleString()} - Saving {goal.currencySymbol}{goal.monthlyGoalSaving.toLocaleString()} = monthly spend limit {goal.currencySymbol}{plannedMonthlySpend.toLocaleString()}. Unused daily money carries forward.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {cards.map((card, i) => (
          <div
            key={i}
            className={cn(
              "glass p-4 rounded-3xl space-y-3 card-shine transition-all duration-300 border-t",
              card.highlight ? 'border-yellow-500/30 ring-1 ring-yellow-500/10' : 'border-white/5'
            )}
          >
            <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
              <card.icon className={cn(
                "w-5 h-5",
                card.color === 'primary' ? 'text-primary' :
                card.color === 'accent' ? 'text-accent' :
                card.color === 'yellow' ? 'text-yellow-400' :
                'text-red-400'
              )} />
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{card.label}</p>
              <div className="relative min-h-7 overflow-hidden">
                <p className={cn(
                  "text-lg font-headline font-bold transition-all duration-500",
                  card.highlight ? 'text-yellow-400' : '',
                  card.value < 0 ? 'text-red-400' : '',
                  isPrivacyMode ? 'blur-md select-none opacity-50' : 'blur-0'
                )}>
                  {card.value < 0 ? '-' : ''}{goal.currencySymbol}{Math.abs(Math.floor(card.value)).toLocaleString()}
                </p>
                {isPrivacyMode && (
                  <div className="absolute inset-0 flex items-center text-[10px] font-black tracking-tighter text-white/20 uppercase">
                    ******
                  </div>
                )}
              </div>
              {card.hint && !isPrivacyMode && <span className="text-[10px] mt-1 text-muted-foreground block">{card.hint}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
