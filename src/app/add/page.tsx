"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFinanceStore, CategoryType } from '@/lib/store';
import { ArrowLeft, Check, ChevronDown } from 'lucide-react';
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }

    addTransaction({
      amount: Number(amount),
      type,
      category,
      date,
      notes,
    });

    toast({
      title: "Success",
      description: `${type.charAt(0).toUpperCase() + type.slice(1)} recorded successfully`,
    });
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <header className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => router.back()}
          className="w-10 h-10 rounded-full glass flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <h1 className="text-2xl font-headline font-bold">Add Transaction</h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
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
          <div className="text-center">
            <Label className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2 block">Amount</Label>
            <div className="flex items-center justify-center">
              <span className="text-4xl font-headline font-bold text-muted-foreground mr-2">{goal.currencySymbol}</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="bg-transparent text-5xl font-headline font-bold text-white focus:outline-none w-full max-w-[200px] placeholder:text-white/10"
                autoFocus
              />
            </div>
          </div>

          <div className="grid gap-6 pt-6">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Category</Label>
              <Select value={category} onValueChange={(val) => setCategory(val as CategoryType)}>
                <SelectTrigger className="h-14 glass border-white/5 rounded-2xl px-4 text-white font-medium">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="glass border-white/10 text-white">
                  {(type === 'income' ? incomeCategories : expenseCategories).map((cat) => (
                    <SelectItem key={cat} value={cat} className="hover:bg-white/5 focus:bg-white/10 rounded-lg">{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Date</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-14 glass border-white/5 rounded-2xl px-4 text-white focus:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Notes (Optional)</Label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What was this for?"
                className="h-14 glass border-white/5 rounded-2xl px-4 text-white focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <Button 
          type="submit" 
          className="w-full h-16 rounded-2xl gradient-primary text-background font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
        >
          <Check className="w-6 h-6 mr-2" />
          Save Transaction
        </Button>
      </form>

      <BottomNav />
    </div>
  );
}