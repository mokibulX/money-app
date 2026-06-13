
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFinanceStore, CategoryType } from '@/lib/store';
import { ArrowLeft, Check, AlertCircle } from 'lucide-react';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function AddTransaction() {
  const router = useRouter();
  const { toast } = useToast();
  const { addTransaction, goal } = useFinanceStore();

  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryType>('Food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const incomeCategories: CategoryType[] = ['Salary', 'Business', 'Freelancing', 'Investment', 'Bonus', 'Other'];
  const expenseCategories: CategoryType[] = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Rent', 'Electricity', 'Internet', 'Education', 'Medical', 'Other'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    
    if (!amount || isNaN(numAmount)) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid number.",
        variant: "destructive",
      });
      return;
    }

    if (numAmount < 1 || numAmount > 100000) {
      toast({
        title: "Limit Exceeded",
        description: "Please enter an amount between 1 and 1,00,000.",
        variant: "destructive",
      });
      return;
    }

    await addTransaction({
      amount: numAmount,
      type,
      category,
      date,
      notes,
    });

    toast({
      title: "Success",
      description: `${type.charAt(0).toUpperCase() + type.slice(1)} of ${goal.currencySymbol}${numAmount.toLocaleString()} recorded.`,
    });
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background p-6 pb-40">
      <header className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => router.back()}
          className="w-10 h-10 rounded-full glass flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-2xl font-headline font-bold">New Entry</h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8 pb-28">
        <div className="flex p-1 rounded-2xl glass mb-6">
          <button
            type="button"
            onClick={() => { setType('expense'); setCategory('Food'); }}
            className={cn(
              "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
              type === 'expense' ? "bg-red-500 text-white shadow-lg shadow-red-500/20" : "text-muted-foreground"
            )}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => { setType('income'); setCategory('Salary'); }}
            className={cn(
              "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
              type === 'income' ? "bg-accent text-background shadow-lg shadow-accent/20" : "text-muted-foreground"
            )}
          >
            Income
          </button>
        </div>

        <div className="space-y-4">
          <div className="text-center relative">
            <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-black mb-4 block">Amount (1 - 1,00,000)</Label>
            <div className="flex items-center justify-center">
              <span className="text-4xl font-headline font-bold text-primary mr-2 opacity-50">{goal.currencySymbol}</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                min="1"
                max="100000"
                className="bg-transparent text-5xl font-headline font-bold text-foreground focus:outline-none w-full max-w-[240px] placeholder:text-muted-foreground/30 text-center"
                autoFocus
              />
            </div>
            {Number(amount) > 100000 && (
              <div className="flex items-center justify-center gap-1 mt-2 text-red-400 text-[10px] font-bold uppercase animate-pulse">
                <AlertCircle className="w-3 h-3" /> Max limit ₹1,00,000
              </div>
            )}
          </div>

          <div className="grid gap-6 pt-10">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Category</Label>
              <Select value={category} onValueChange={(val) => setCategory(val as CategoryType)}>
                <SelectTrigger className="h-14 glass border-border rounded-2xl px-4 text-foreground font-medium">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="glass-darker border-border text-foreground">
                  {(type === 'income' ? incomeCategories : expenseCategories).map((cat) => (
                    <SelectItem key={cat} value={cat} className="hover:bg-white/5 focus:bg-white/10 rounded-lg">{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Date</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-14 glass border-border rounded-2xl px-4 text-foreground focus:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Description</Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes..."
                className="h-14 glass border-border rounded-2xl px-4 text-foreground focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <Button 
          type="submit" 
          className="w-full h-16 rounded-2xl gradient-primary text-background font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all mb-4"
        >
          <Check className="w-6 h-6 mr-2" />
          Record {type}
        </Button>
      </form>

      <BottomNav />
    </div>
  );
}
