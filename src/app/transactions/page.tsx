
"use client";

import { useFinanceStore } from '@/lib/store';
import { BottomNav } from '@/components/layout/BottomNav';
import { TransactionList } from '@/components/transactions/TransactionList';
import { Search, Filter, ArrowDownUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

export default function HistoryPage() {
  const { transactions, isLoaded } = useFinanceStore();
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');

  return (
    <div className="min-h-screen bg-background p-6 pb-32">
      <header className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 relative glass rounded-lg flex items-center justify-center p-1 border-white/10">
          {logo && (
            <Image 
              src={logo.imageUrl} 
              alt={logo.description} 
              width={32} 
              height={32} 
              data-ai-hint={logo.imageHint}
              className="object-contain"
            />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-headline font-bold text-white leading-none">Activity <span className="text-primary">Ledger</span></h1>
          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Transaction history</p>
        </div>
      </header>

      <div className="space-y-6">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search transactions..." 
              className="glass border-white/5 pl-10 h-12 rounded-xl text-white placeholder:text-muted-foreground focus:ring-primary"
            />
          </div>
          <button className="w-12 h-12 glass rounded-xl flex items-center justify-center active:scale-95 transition-transform border border-white/5">
            <Filter className="w-5 h-5 text-white/60" />
          </button>
          <button className="w-12 h-12 glass rounded-xl flex items-center justify-center active:scale-95 transition-transform border border-white/5">
            <ArrowDownUp className="w-5 h-5 text-white/60" />
          </button>
        </div>

        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Transactions List</h3>
            <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">{transactions.length} Total</span>
          </div>
          {isLoaded ? (
            <TransactionList transactions={transactions} />
          ) : (
            <div className="space-y-4">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="h-20 glass rounded-2xl animate-pulse" />
              ))}
            </div>
          )}
        </section>
      </div>

      <BottomNav />
    </div>
  );
}
