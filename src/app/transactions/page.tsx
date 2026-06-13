
"use client";

import { useMemo, useState } from 'react';
import { useFinanceStore } from '@/lib/store';
import { BottomNav } from '@/components/layout/BottomNav';
import { TransactionList } from '@/components/transactions/TransactionList';
import { Search, Filter, ArrowDownUp, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import Link from 'next/link';

export default function HistoryPage() {
  const { transactions, isLoaded } = useFinanceStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [sortNewestFirst, setSortNewestFirst] = useState(true);
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');

  const visibleTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions
      .filter(transaction => typeFilter === 'all' || transaction.type === typeFilter)
      .filter(transaction => {
        if (!query) return true;
        return transaction.category.toLowerCase().includes(query) ||
          transaction.notes?.toLowerCase().includes(query) ||
          transaction.amount.toString().includes(query);
      })
      .sort((a, b) => sortNewestFirst ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
  }, [search, sortNewestFirst, transactions, typeFilter]);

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
          <h1 className="text-2xl font-headline font-bold text-foreground leading-none">Activity <span className="text-primary">Ledger</span></h1>
          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Transaction history</p>
        </div>
      </header>

      <div className="space-y-6">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search transactions..." 
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="glass border-border pl-10 h-12 rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-primary"
            />
          </div>
          <button
            onClick={() => setTypeFilter(current => current === 'all' ? 'expense' : current === 'expense' ? 'income' : 'all')}
            className="w-12 h-12 glass rounded-xl flex items-center justify-center active:scale-95 transition-transform border border-white/5"
            aria-label="Filter transactions"
          >
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={() => setSortNewestFirst(current => !current)}
            className="w-12 h-12 glass rounded-xl flex items-center justify-center active:scale-95 transition-transform border border-white/5"
            aria-label="Sort transactions"
          >
            <ArrowDownUp className="w-5 h-5 text-muted-foreground" />
          </button>
          <Link href="/add" className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center active:scale-95 transition-transform">
            <Plus className="w-5 h-5 text-background" />
          </Link>
        </div>

        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {typeFilter === 'all' ? 'All Transactions' : typeFilter}
            </h3>
            <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">{visibleTransactions.length} Total</span>
          </div>
          {isLoaded ? (
            <TransactionList transactions={visibleTransactions} editable />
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
