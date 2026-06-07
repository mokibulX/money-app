
"use client";

import { useFinance } from '@/lib/store';
import { Wallet, TrendingUp, TrendingDown, Target, Zap, Eye, EyeOff } from 'lucide-react';
import { differenceInDays, endOfMonth, startOfToday } from 'date-fns';
import { translations } from '@/lib/translations';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function SummaryCards() {
  const { goal, totalExpenses, totalIncome } = useFinance();
  const [showOverride, setShowOverride] = useState(false);
  
  const today = startOfToday();
  const lastDay = endOfMonth(today);
  const remainingDays = Math.max(1, differenceInDays(lastDay, today) + 1);

  const balance = totalIncome - totalExpenses;
  const availableForMonth = goal.monthlyIncome - goal.monthlyGoalSaving;
  const remainingBudget = availableForMonth - totalExpenses;
  const dailySafeLimit = Math.max(0, remainingBudget / remainingDays);

  const t = translations[goal.language || 'en'];
  const isPrivacyMode = goal.settings.privacyMode && !showOverride;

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
    <div className="relative">
      {goal.settings.privacyMode && (
        <button 
          onClick={() => setShowOverride(!showOverride)}
          className="absolute -top-6 right-0 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors z-20"
        >
          {showOverride ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          {showOverride ? 'Hide Sensitive' : 'Show Sensitive'}
        </button>
      )}
      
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
              <div className="relative h-7 overflow-hidden">
                <p className={cn(
                  "text-lg font-headline font-bold transition-all duration-500",
                  card.highlight ? 'text-yellow-400' : '',
                  isPrivacyMode ? 'blur-md select-none opacity-50' : 'blur-0'
                )}>
                  {goal.currencySymbol}{Math.floor(card.value).toLocaleString()}
                </p>
                {isPrivacyMode && (
                  <div className="absolute inset-0 flex items-center text-[10px] font-black tracking-tighter text-white/20 uppercase">
                    ••••••
                  </div>
                )}
              </div>
              {card.value < 0 && !isPrivacyMode && <span className="text-[10px] mt-1 text-red-400 opacity-80 block">{t.overBudget}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
