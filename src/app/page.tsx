
"use client";

import { useState } from 'react';
import { useFinance } from '@/lib/store';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { BottomNav } from '@/components/layout/BottomNav';
import { AIAdvisorCard } from '@/components/dashboard/AIAdvisorCard';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { TransactionList } from '@/components/transactions/TransactionList';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { translations } from '@/lib/translations';
import { LogOut, Settings } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  const { isLoaded, currentMonthTransactions, goal } = useFinance();
  const { auth } = useAuth();
  const router = useRouter();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');
  const avatar = PlaceHolderImages.find(img => img.id === 'user-avatar');

  const t = translations[goal.language || 'en'];

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
    }
    window.location.replace('/login');
  };

  if (!isLoaded) {
    return (
      <div className="p-6 space-y-8 animate-in fade-in duration-500">
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-xl" />
            <div>
              <Skeleton className="h-3 w-16 mb-1" />
              <Skeleton className="h-6 w-32" />
            </div>
          </div>
          <Skeleton className="h-12 w-12 rounded-full" />
        </header>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
        <Skeleton className="h-48 rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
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
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 relative glass rounded-xl flex items-center justify-center p-1 border-white/10 shadow-lg shadow-primary/10 ring-1 ring-white/10 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-50" />
              {logo && (
                <Image 
                  src={logo.imageUrl} 
                  alt={logo.description} 
                  width={40} 
                  height={40} 
                  data-ai-hint={logo.imageHint}
                  className="object-contain relative z-10"
                />
              )}
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest leading-none mb-1">{t.welcome}</p>
              <h1 className="text-xl font-headline font-bold text-foreground leading-none">{t.smartExpense.split(' ')[0]} <span className="text-primary">{t.smartExpense.split(' ')[1] || ''}</span></h1>
            </div>
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsUserMenuOpen((open) => !open)}
              className="w-12 h-12 rounded-full border border-white/10 glass flex items-center justify-center overflow-hidden ring-1 ring-white/5 shadow-inner active:scale-95"
              aria-label="Open user menu"
            >
              {avatar && (
                <Image
                  src={avatar.imageUrl}
                  alt={avatar.description}
                  width={48}
                  height={48}
                  data-ai-hint={avatar.imageHint}
                  className="w-full h-full object-cover"
                />
              )}
            </button>
            {isUserMenuOpen && (
              <div className="absolute right-0 top-14 z-50 w-44 rounded-2xl glass-darker border border-border p-2 shadow-2xl">
                <button
                  type="button"
                  onClick={() => router.push('/profile')}
                  className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-foreground hover:bg-white/5 active:scale-95"
                >
                  <Settings className="w-4 h-4 text-primary" /> Settings
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-destructive hover:bg-destructive/10 active:scale-95"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        <SummaryCards />

        <AIAdvisorCard />

        <section className="space-y-4">
          <div className="flex justify-between items-end">
            <h2 className="text-lg font-headline font-semibold">{t.recentActivity}</h2>
            <button className="text-primary text-xs font-bold uppercase tracking-widest hover:underline">{t.viewAll}</button>
          </div>
          <TransactionList transactions={currentMonthTransactions.slice(0, 5)} />
        </section>
      </div>

      <BottomNav />
    </div>
  );
}
