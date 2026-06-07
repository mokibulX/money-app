"use client";

import { useFinanceStore } from '@/lib/store';
import { BottomNav } from '@/components/layout/BottomNav';
import { AIAdvisorCard } from '@/components/dashboard/AIAdvisorCard';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { TransactionList } from '@/components/transactions/TransactionList';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { isLoaded, goal, totalExpenses, currentMonthTransactions } = useFinanceStore();

  if (!isLoaded) {
    return (
      <div className="p-6 space-y-8 animate-in fade-in duration-500">
        <header className="flex justify-between items-center mb-8">
          <div>
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-40" />
          </div>
          <Skeleton className="h-10 w-10 rounded-full" />
        </header>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
        <Skeleton className="h-48 rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-1/4 left-0 w-48 h-48 bg-accent/5 rounded-full blur-3xl pointer-events-none translate-x-[-1/2]" />

      <div className="p-6 pb-32 space-y-8 relative z-10">
        <header className="flex justify-between items-center">
          <div>
            <p className="text-muted-foreground text-sm font-medium tracking-tight">Welcome back,</p>
            <h1 className="text-3xl font-headline font-bold text-foreground">Prospera <span className="text-primary">AI</span></h1>
          </div>
          <div className="w-12 h-12 rounded-full border border-white/10 glass flex items-center justify-center overflow-hidden">
            <img 
              src="https://picsum.photos/seed/prospera/200" 
              alt="Avatar" 
              className="w-full h-full object-cover"
            />
          </div>
        </header>

        <SummaryCards />

        <AIAdvisorCard />

        <section className="space-y-4">
          <div className="flex justify-between items-end">
            <h2 className="text-xl font-headline font-semibold">Recent Activity</h2>
            <button className="text-primary text-sm font-medium hover:underline">See all</button>
          </div>
          <TransactionList transactions={currentMonthTransactions.slice(0, 5)} />
        </section>
      </div>

      <BottomNav />
    </div>
  );
}