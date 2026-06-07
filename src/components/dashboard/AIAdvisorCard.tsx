"use client";

import { useEffect, useState } from 'react';
import { aiSmartBudgetAdvisorInsights, AISmartBudgetAdvisorOutput } from '@/ai/flows/ai-smart-budget-advisor-insights';
import { useFinanceStore } from '@/lib/store';
import { Sparkles, ArrowRight, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AIAdvisorCard() {
  const { goal, totalExpenses } = useFinanceStore();
  const [insights, setInsights] = useState<AISmartBudgetAdvisorOutput | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchInsights() {
      setLoading(true);
      try {
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        
        const result = await aiSmartBudgetAdvisorInsights({
          monthlyIncome: goal.monthlyIncome,
          monthlyGoalSaving: goal.monthlyGoalSaving,
          currentMonthExpenses: totalExpenses,
          currentDayOfMonth: today.getDate(),
          totalDaysInMonth: daysInMonth,
          currencySymbol: goal.currencySymbol,
        });
        setInsights(result);
      } catch (error) {
        console.error("AI Insights fetch failed:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchInsights();
  }, [goal, totalExpenses]);

  if (loading) {
    return (
      <div className="glass p-6 rounded-3xl animate-pulse space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-primary/20" />
          <div className="h-4 w-32 bg-white/10 rounded" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full bg-white/5 rounded" />
          <div className="h-4 w-2/3 bg-white/5 rounded" />
        </div>
      </div>
    );
  }

  if (!insights) return null;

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
      {/* Glow Effect */}
      <div className="absolute top-0 right-0 w-32 h-32 gradient-primary blur-[60px] opacity-10 group-hover:opacity-20 transition-opacity" />

      <div className="flex flex-col gap-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("p-1.5 rounded-lg bg-white/10", style.color)}>
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-sm font-headline font-bold tracking-tight text-white">Prospera Intelligence</span>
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
              <p className="text-2xl font-headline font-bold tracking-tighter text-white">
                {goal.currencySymbol}{Math.max(0, Math.floor(insights.dailyRecommendedSpending)).toLocaleString()}
              </p>
            </div>
            <div className="w-[1px] h-8 bg-white/5" />
            <div className="flex-1 text-right">
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Remaining Budget</p>
              <p className="text-2xl font-headline font-bold tracking-tighter text-white">
                {goal.currencySymbol}{Math.max(0, Math.floor(insights.remainingBudget)).toLocaleString()}
              </p>
            </div>
          </div>

          {insights.recommendation && (
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 mt-2">
              <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", style.color)} />
              <p className="text-xs text-muted-foreground leading-relaxed">
                <span className="font-bold text-foreground block mb-0.5">Strategy Recommendation:</span>
                {insights.recommendation}
              </p>
            </div>
          )}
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