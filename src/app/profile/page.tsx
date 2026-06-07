
"use client";

import { useState } from 'react';
import { useFinance } from '@/lib/store';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Shield, Bell, LogOut, ChevronRight, Save, Target, Languages } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { translations, languages, LanguageCode } from '@/lib/translations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';

export default function Profile() {
  const { goal, updateGoal, setLanguage } = useFinance();
  const { toast } = useToast();
  const avatar = PlaceHolderImages.find(img => img.id === 'user-avatar');
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');
  
  const [income, setIncome] = useState(goal.monthlyIncome.toString());
  const [savings, setSavings] = useState(goal.monthlyGoalSaving.toString());

  const t = translations[goal.language || 'en'];

  const handleSave = () => {
    updateGoal({
      ...goal,
      monthlyIncome: Number(income),
      monthlyGoalSaving: Number(savings),
    });
    toast({
      title: t.settingsSaved,
      description: "Your financial goals have been updated.",
    });
  };

  const handleOptionClick = (label: string) => {
    toast({
      title: label,
      description: "Feature coming soon in the next update!",
    });
  };

  const menuItems = [
    { icon: Bell, label: goal.language === 'en' ? 'Notifications' : 'নোটিফিকেশন', value: 'On' },
    { icon: Shield, label: goal.language === 'en' ? 'Security' : 'নিরাপত্তা', value: 'Biometric' },
    { icon: Settings, label: goal.language === 'en' ? 'Appearance' : 'থিম', value: 'Dark' },
  ];

  return (
    <div className="min-h-screen bg-background p-6 pb-32">
      <header className="mb-10 flex flex-col items-center">
        <div className="w-16 h-16 relative glass rounded-2xl flex items-center justify-center p-2 border-white/10 mb-6">
          {logo && (
            <Image 
              src={logo.imageUrl} 
              alt={logo.description} 
              width={48} 
              height={48} 
              data-ai-hint={logo.imageHint}
              className="object-contain"
            />
          )}
        </div>
        <div className="w-24 h-24 rounded-full gradient-primary p-1 mb-4">
          <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden border-2 border-background">
             {avatar && (
               <Image 
                src={avatar.imageUrl} 
                alt={avatar.description} 
                width={96} 
                height={96} 
                data-ai-hint={avatar.imageHint}
                className="w-full h-full object-cover"
              />
             )}
          </div>
        </div>
        <h1 className="text-2xl font-headline font-bold text-white leading-none">Alex Prosper</h1>
        <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground mt-2">Wealth Builder Strategy</p>
      </header>

      <div className="space-y-8">
        <section className="glass rounded-3xl p-6 border-t border-white/5 shadow-xl shadow-black/20">
          <h3 className="font-headline font-bold text-white text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" /> {t.monthlyStrategy}
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{t.plannedIncome}</Label>
              <Input 
                type="number" 
                value={income} 
                onChange={(e) => setIncome(e.target.value)}
                className="glass border-white/5 h-12 rounded-xl px-4 font-headline font-bold text-white focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{t.targetSavings}</Label>
              <Input 
                type="number" 
                value={savings} 
                onChange={(e) => setSavings(e.target.value)}
                className="glass border-white/5 h-12 rounded-xl px-4 font-headline font-bold text-accent focus:ring-accent"
              />
            </div>
            <Button onClick={handleSave} className="w-full h-14 rounded-xl gradient-primary text-background font-black uppercase tracking-widest text-xs mt-2 shadow-lg shadow-primary/20">
              <Save className="w-4 h-4 mr-2" /> {t.updateTargets}
            </Button>
          </div>
        </section>

        <section className="glass rounded-3xl p-6 border-t border-white/5 shadow-xl shadow-black/20">
          <h3 className="font-headline font-bold text-white text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
            <Languages className="w-4 h-4 text-primary" /> {t.language}
          </h3>
          <Select value={goal.language} onValueChange={(val) => setLanguage(val as LanguageCode)}>
            <SelectTrigger className="glass border-white/5 h-14 rounded-xl px-4 font-headline font-bold text-white">
              <SelectValue placeholder="Select Language" />
            </SelectTrigger>
            <SelectContent className="glass-darker border-white/10 text-white">
              {languages.map((lang) => (
                <SelectItem key={lang.code} value={lang.code} className="hover:bg-white/5 focus:bg-white/10 rounded-lg">
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </section>

        <section className="space-y-3">
          {menuItems.map((item, i) => (
            <button 
              key={i} 
              onClick={() => handleOptionClick(item.label)}
              className="w-full glass p-4 rounded-2xl flex items-center justify-between group hover:bg-white/5 transition-all"
            >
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

        <button 
          onClick={() => handleOptionClick(t.signOut)}
          className="w-full p-4 rounded-2xl border border-red-500/20 bg-red-500/5 text-red-400 font-headline font-bold flex items-center justify-center gap-2 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5" /> {t.signOut}
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
