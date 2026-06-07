
"use client";

import { useState } from 'react';
import { useFinance } from '@/lib/store';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Shield, Bell, LogOut, Save, Target, Languages, Eye, EyeOff, Moon, Sun, Smartphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { translations, languages, LanguageCode } from '@/lib/translations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Image from 'next/image';

export default function Profile() {
  const { goal, updateGoal, setLanguage, updateSettings } = useFinance();
  const { toast } = useToast();
  const avatar = PlaceHolderImages.find(img => img.id === 'user-avatar');
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');
  
  const [income, setIncome] = useState(goal.monthlyIncome.toString());
  const [savings, setSavings] = useState(goal.monthlyGoalSaving.toString());

  const t = translations[goal.language || 'en'];

  const handleSaveGoals = () => {
    updateGoal({
      ...goal,
      monthlyIncome: Number(income),
      monthlyGoalSaving: Number(savings),
    });
    toast({
      title: t.settingsSaved,
      description: "Financial goals updated successfully.",
    });
  };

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

      <div className="space-y-6">
        {/* Strategy Section */}
        <section className="glass rounded-3xl p-6 border-t border-white/5 shadow-xl">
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
                className="glass border-white/5 h-12 rounded-xl px-4 font-headline font-bold text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{t.targetSavings}</Label>
              <Input 
                type="number" 
                value={savings} 
                onChange={(e) => setSavings(e.target.value)}
                className="glass border-white/5 h-12 rounded-xl px-4 font-headline font-bold text-accent"
              />
            </div>
            <Button onClick={handleSaveGoals} className="w-full h-14 rounded-xl gradient-primary text-background font-black uppercase tracking-widest text-xs mt-2">
              <Save className="w-4 h-4 mr-2" /> {t.updateTargets}
            </Button>
          </div>
        </section>

        {/* Settings Accordion */}
        <Accordion type="single" collapsible className="space-y-3">
          {/* Language */}
          <AccordionItem value="language" className="glass rounded-2xl border-none px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <Languages className="w-5 h-5 text-primary" />
                </div>
                <span className="font-headline font-bold text-sm text-white">{t.language}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <Select value={goal.language} onValueChange={(val) => setLanguage(val as LanguageCode)}>
                <SelectTrigger className="glass border-white/5 h-12 rounded-xl px-4 font-headline font-bold text-white">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent className="glass-darker border-white/10 text-white">
                  {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>{lang.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </AccordionContent>
          </AccordionItem>

          {/* Notifications */}
          <AccordionItem value="notifications" className="glass rounded-2xl border-none px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-yellow-400" />
                </div>
                <span className="font-headline font-bold text-sm text-white">{goal.language === 'en' ? 'Notifications' : 'নোটিফিকেশন'}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Budget Alerts</Label>
                <Switch 
                  checked={goal.settings.notificationsEnabled} 
                  onCheckedChange={(val) => updateSettings({ notificationsEnabled: val })} 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Daily Reminders</Label>
                <Switch 
                  checked={goal.settings.dailyReminder} 
                  onCheckedChange={(val) => updateSettings({ dailyReminder: val })} 
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Security */}
          <AccordionItem value="security" className="glass rounded-2xl border-none px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-green-400" />
                </div>
                <span className="font-headline font-bold text-sm text-white">{goal.language === 'en' ? 'Security' : 'নিরাপত্তা'}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <Label className="text-sm">Privacy Mode</Label>
                  <p className="text-[10px] text-muted-foreground italic">Blurs amounts on home screen</p>
                </div>
                <Switch 
                  checked={goal.settings.privacyMode} 
                  onCheckedChange={(val) => {
                    updateSettings({ privacyMode: val });
                    toast({ title: val ? "Privacy Mode Enabled" : "Privacy Mode Disabled", description: val ? "Balances are now hidden." : "Balances are now visible." });
                  }} 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Biometric Lock</Label>
                <Switch 
                  checked={goal.settings.biometricEnabled} 
                  onCheckedChange={(val) => updateSettings({ biometricEnabled: val })} 
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Appearance */}
          <AccordionItem value="appearance" className="glass rounded-2xl border-none px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <Settings className="w-5 h-5 text-accent" />
                </div>
                <span className="font-headline font-bold text-sm text-white">{goal.language === 'en' ? 'Appearance' : 'থিম'}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'light', icon: Sun, label: 'Light' },
                  { id: 'dark', icon: Moon, label: 'Dark' },
                  { id: 'system', icon: Smartphone, label: 'System' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => updateSettings({ theme: mode.id as any })}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                      goal.settings.theme === mode.id 
                        ? 'bg-primary/20 border-primary text-primary' 
                        : 'glass border-white/5 text-muted-foreground'
                    }`}
                  >
                    <mode.icon className="w-5 h-5" />
                    <span className="text-[10px] font-bold">{mode.label}</span>
                  </button>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <button 
          onClick={() => toast({ title: "Sign Out", description: "You have been signed out safely." })}
          className="w-full p-4 rounded-2xl border border-red-500/20 bg-red-500/5 text-red-400 font-headline font-bold flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" /> {t.signOut}
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
