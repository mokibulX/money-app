"use client";

import { useMemo } from 'react';
import { useFinanceStore } from '@/lib/store';
import { Sparkles, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

type InsightType = 'good' | 'warning' | 'critical';

interface OfflineInsight {
  type: InsightType;
  message: string;
  recommendation: string;
  dailyRecommendedSpending: number;
  remainingBudget: number;
  currentSpendingRatePercentage: number;
}

function buildOfflineInsight(
  monthlyIncome: number,
  monthlyGoalSaving: number,
  currentMonthExpenses: number,
  currencySymbol: string
): OfflineInsight {
  const today = new Date();
  const currentDayOfMonth = today.getDate();
  const totalDaysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const remainingDays = Math.max(1, totalDaysInMonth - currentDayOfMonth);
  const availableBudget = Math.max(0, monthlyIncome - monthlyGoalSaving);
  const remainingBudget = availableBudget - currentMonthExpenses;
  const dailyRecommendedSpending = remainingBudget / remainingDays;
  const currentSpendingRatePercentage = availableBudget > 0
    ? Math.round((currentMonthExpenses / availableBudget) * 100)
    : 0;

  if (remainingBudget < 0 || currentSpendingRatePercentage >= 100) {
    return {
      type: 'critical',
      message: `You have crossed this month's planned spending budget by ${currencySymbol}${Math.abs(remainingBudget).toLocaleString()}.`,
      recommendation: 'Pause non-essential expenses and record every payment for the next few days.',
      dailyRecommendedSpending,
      remainingBudget,
      currentSpendingRatePercentage,
    };
  }

  if (currentSpendingRatePercentage >= 75) {
    return {
      type: 'warning',
      message: `You have used ${currentSpendingRatePercentage}% of your planned budget. Keep daily spending near ${currencySymbol}${Math.max(0, Math.floor(dailyRecommendedSpending)).toLocaleString()}.`,
      recommendation: 'Review food, shopping, and entertainment spending before adding new expenses.',
      dailyRecommendedSpending,
      remainingBudget,
      currentSpendingRatePercentage,
    };
  }

  return {
    type: 'good',
    message: `You are on track. ${currencySymbol}${Math.max(0, Math.floor(remainingBudget)).toLocaleString()} is still available after your saving goal.`,
    recommendation: 'Keep logging income and expenses so the monthly picture stays accurate.',
    dailyRecommendedSpending,
    remainingBudget,
    currentSpendingRatePercentage,
  };
}

export function AIAdvisorCard() {
  const { goal, totalExpenses } = useFinanceStore();

  const insights = useMemo(() => buildOfflineInsight(
    goal.monthlyIncome,
    goal.monthlyGoalSaving,
    totalExpenses,
    goal.currencySymbol
  ), [goal.currencySymbol, goal.monthlyGoalSaving, goal.monthlyIncome, totalExpenses]);

  const typeStyles = {
    good: {
      border: 'border-green-500/30',
      icon: CheckCircle2,
      color: 'text-green-400',
      bg: 'bg-green-500/5'
    },
    warning: {
      border: 'border-yellow-500/30',
      icon: AlertTriangle,
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/5'
    },
    critical: {
      border: 'border-red-500/30',
      icon: ShieldAlert,
      color: 'text-red-400',
      bg: 'bg-red-500/5'
    }
  };

  const style = typeStyles[insights.type];
  const Icon = style.icon;

  return (
    <div className={cn(
      "glass p-6 rounded-3xl relative overflow-hidden transition-all duration-500 group border-l-4",
      style.border,
      style.bg
    )}>
      <div className="absolute top-0 right-0 w-32 h-32 gradient-primary blur-[60px] opacity-10 group-hover:opacity-20 transition-opacity" />

      <div className="flex flex-col gap-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("p-1.5 rounded-lg bg-white/10", style.color)}>
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-sm font-headline font-bold tracking-tight text-foreground">Offline Intelligence</span>
          </div>
          <div className={cn("px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border", style.border, style.color)}>
            {insights.type}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-foreground/90 font-medium italic">
            "{insights.message}"
          </p>

          <div className="flex items-center gap-4 py-2 border-y border-white/5">
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Safe Daily Spending</p>
              <p className="text-2xl font-headline font-bold tracking-tighter text-foreground">
                {goal.currencySymbol}{Math.max(0, Math.floor(insights.dailyRecommendedSpending)).toLocaleString()}
              </p>
            </div>
            <div className="w-[1px] h-8 bg-white/5" />
            <div className="flex-1 text-right">
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Remaining Budget</p>
              <p className="text-2xl font-headline font-bold tracking-tighter text-foreground">
                {goal.currencySymbol}{Math.max(0, Math.floor(insights.remainingBudget)).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 mt-2">
            <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", style.color)} />
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-bold text-foreground block mb-0.5">Strategy Recommendation:</span>
              {insights.recommendation}
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          <span>{insights.currentSpendingRatePercentage}% Budget Used</span>
          <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className={cn("h-full", insights.currentSpendingRatePercentage > 90 ? "bg-red-400" : "bg-primary")}
              style={{ width: `${Math.min(100, insights.currentSpendingRatePercentage)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
