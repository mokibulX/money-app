"use client";

import { useState, useEffect } from 'react';
import { useFinanceStore } from '@/lib/store';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Settings, Shield, Bell, LogOut, ChevronRight, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Profile() {
  const { goal, updateGoal } = useFinanceStore();
  const { toast } = useToast();
  
  const [income, setIncome] = useState(goal.monthlyIncome.toString());
  const [savings, setSavings] = useState(goal.monthlyGoalSaving.toString());

  const handleSave = () => {
    updateGoal({
      ...goal,
      monthlyIncome: Number(income),
      monthlyGoalSaving: Number(savings),
    });
    toast({
      title: "Settings Saved",
      description: "Your financial goals have been updated.",
    });
  };

  const menuItems = [
    { icon: Bell, label: 'Notifications', value: 'On' },
    { icon: Shield, label: 'Security', value: 'Biometric' },
    { icon: Settings, label: 'Appearance', value: 'Dark' },
  ];

  return (
    <div className="min-h-screen bg-background p-6 pb-32">
      <header className="mb-10 text-center">
        <div className="w-24 h-24 rounded-full gradient-primary mx-auto mb-4 p-1">
          <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden">
             <img 
              src="https://picsum.photos/seed/prospera/200" 
              alt="Avatar" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <h1 className="text-2xl font-headline font-bold text-white">Alex Prosper</h1>
        <p className="text-sm text-muted-foreground font-medium">Wealth Builder Plan</p>
      </header>

      <div className="space-y-8">
        <section className="glass rounded-3xl p-6">
          <h3 className="font-headline font-bold text-white mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" /> Monthly Goals
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Planned Monthly Income</Label>
              <Input 
                type="number" 
                value={income} 
                onChange={(e) => setIncome(e.target.value)}
                className="glass border-white/5 h-12 rounded-xl px-4 font-headline font-bold text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Target Monthly Savings</Label>
              <Input 
                type="number" 
                value={savings} 
                onChange={(e) => setSavings(e.target.value)}
                className="glass border-white/5 h-12 rounded-xl px-4 font-headline font-bold text-accent"
              />
            </div>
            <Button onClick={handleSave} className="w-full h-12 rounded-xl gradient-primary text-background font-bold mt-2">
              <Save className="w-4 h-4 mr-2" /> Save Targets
            </Button>
          </div>
        </section>

        <section className="space-y-3">
          {menuItems.map((item, i) => (
            <button key={i} className="w-full glass p-4 rounded-2xl flex items-center justify-between group hover:bg-white/5 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <item.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <span className="font-headline font-bold text-sm text-white">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">{item.value}</span>
                <ChevronRight className="w-4 h-4 text-white/20" />
              </div>
            </button>
          ))}
        </section>

        <button className="w-full p-4 rounded-2xl border border-red-500/20 bg-red-500/5 text-red-400 font-headline font-bold flex items-center justify-center gap-2 hover:bg-red-500/10 transition-colors">
          <LogOut className="w-5 h-5" /> Sign Out
        </button>
      </div>

      <BottomNav />
    </div>
  );
}

import { Target } from 'lucide-react';