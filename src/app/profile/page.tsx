"use client";

import { useState, useEffect } from 'react';
import { useFinance } from '@/lib/store';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Bell, Save, Target, Languages, Sun, Moon, Smartphone, Sparkles, LogOut, Wifi, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { translations, languages, LanguageCode } from '@/lib/translations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Image from 'next/image';

export default function Profile() {
  const { goal, updateGoal, setLanguage, updateSettings, syncStatus } = useFinance();
  const { auth } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');
  const avatar = PlaceHolderImages.find(img => img.id === 'user-avatar');
  
  const [income, setIncome] = useState(goal.monthlyIncome.toString());
  const [savings, setSavings] = useState(goal.monthlyGoalSaving.toString());
  const [activeMonth, setActiveMonth] = useState(goal.activeMonth || new Date().toISOString().slice(0, 7));

  useEffect(() => {
    setIncome(goal.monthlyIncome.toString());
    setSavings(goal.monthlyGoalSaving.toString());
    setActiveMonth(goal.activeMonth || new Date().toISOString().slice(0, 7));
  }, [goal]);

  const t = translations[goal.language || 'en'];

  const handleSaveGoals = () => {
    const monthlyIncome = Number(income);
    const monthlyGoalSaving = Number(savings);

    if (Number.isNaN(monthlyIncome) || Number.isNaN(monthlyGoalSaving) || monthlyIncome < 0 || monthlyGoalSaving < 0 || monthlyGoalSaving > monthlyIncome || !activeMonth) {
      toast({
        title: "Check amounts",
        description: "Income and saving must be valid. Saving target cannot be higher than income.",
        variant: "destructive",
      });
      return;
    }

    updateGoal({
      ...goal,
      monthlyIncome,
      monthlyGoalSaving,
      activeMonth,
    });
    toast({
      title: t.settingsSaved,
      description: "Financial goals updated successfully.",
    });
  };

  const handleDeleteGoal = async () => {
    const ok = window.confirm('Delete this monthly plan? Your income and saving target will become 0.');
    if (!ok) return;

    await updateGoal({
      ...goal,
      monthlyIncome: 0,
      monthlyGoalSaving: 0,
      activeMonth: activeMonth || new Date().toISOString().slice(0, 7),
    });
    toast({
      title: "Monthly plan deleted",
      description: "You can add a new income and saving goal anytime.",
    });
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-background p-6 pb-32">
      <header className="mb-10 flex flex-col items-center">
        <div className="w-16 h-16 relative glass rounded-2xl flex items-center justify-center p-2 border-primary/20 mb-6 shadow-xl shadow-primary/10">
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
        <div className="w-24 h-24 rounded-full gradient-primary p-1 mb-4 shadow-2xl shadow-primary/20">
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
        <h1 className="text-2xl font-headline font-bold text-foreground leading-none">{user?.displayName || 'Money Limiter User'}</h1>
        <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground mt-2 flex items-center gap-2">
          <Wifi className="w-3 h-3" /> {syncStatus === 'synced' ? 'Cloud sync active' : 'Sync connecting'}
        </p>
      </header>

      <div className="space-y-6">
        {/* Strategy Section */}
        <section className="glass rounded-3xl p-6 border-t border-border shadow-xl">
          <h3 className="font-headline font-bold text-foreground text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" /> {t.monthlyStrategy}
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Select Month</Label>
              <Input
                type="month"
                value={activeMonth}
                onChange={(e) => setActiveMonth(e.target.value)}
                className="glass border-border h-12 rounded-xl px-4 font-headline font-bold text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{t.plannedIncome}</Label>
              <Input 
                type="number" 
                value={income} 
                onChange={(e) => setIncome(e.target.value)}
                className="glass border-border h-12 rounded-xl px-4 font-headline font-bold text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{t.targetSavings}</Label>
              <Input 
                type="number" 
                value={savings} 
                onChange={(e) => setSavings(e.target.value)}
                className="glass border-border h-12 rounded-xl px-4 font-headline font-bold text-accent"
              />
            </div>
            <Button onClick={handleSaveGoals} className="w-full h-14 rounded-xl gradient-primary text-primary-foreground font-black uppercase tracking-widest text-xs mt-2 shadow-lg shadow-primary/20">
              <Save className="w-4 h-4 mr-2" /> {t.updateTargets}
            </Button>
            <button
              onClick={handleDeleteGoal}
              className="w-full h-12 rounded-xl border border-destructive/20 bg-destructive/5 text-destructive font-black uppercase tracking-widest text-xs inline-flex items-center justify-center gap-2 active:scale-95"
            >
              <Trash2 className="w-4 h-4" /> Delete Monthly Plan
            </button>
            <div className="rounded-2xl bg-primary/5 border border-primary/15 p-4 text-xs text-muted-foreground leading-relaxed">
              Spend limit: <span className="font-bold text-foreground">{goal.currencySymbol}{Math.max(0, Number(income || 0) - Number(savings || 0)).toLocaleString()}</span> per month. If you do not spend today, that money carries into tomorrow.
            </div>
          </div>
        </section>

        {/* Settings Accordion */}
        <Accordion type="single" collapsible className="space-y-3">
          {/* Language */}
          <AccordionItem value="language" className="glass rounded-2xl border-none px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Languages className="w-5 h-5 text-primary" />
                </div>
                <span className="font-headline font-bold text-sm text-foreground">{t.language}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <Select value={goal.language} onValueChange={(val) => setLanguage(val as LanguageCode)}>
                <SelectTrigger className="glass border-border h-12 rounded-xl px-4 font-headline font-bold text-foreground">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent className="glass-darker border-border text-foreground">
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
                <div className="w-10 h-10 rounded-xl bg-yellow-400/10 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-yellow-500" />
                </div>
                <span className="font-headline font-bold text-sm text-foreground">Notifications</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 space-y-4">
              <div className="flex items-center justify-between p-2 rounded-xl hover:bg-muted/50 transition-colors">
                <Label className="text-sm font-medium">Budget Alerts</Label>
                <Switch 
                  checked={goal.settings?.notificationsEnabled} 
                  onCheckedChange={(val) => updateSettings({ notificationsEnabled: val })} 
                />
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl hover:bg-muted/50 transition-colors">
                <Label className="text-sm font-medium">Daily Reminders</Label>
                <Switch 
                  checked={goal.settings?.dailyReminder} 
                  onCheckedChange={(val) => updateSettings({ dailyReminder: val })} 
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Security */}
          <AccordionItem value="security" className="glass rounded-2xl border-none px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-accent" />
                </div>
                <span className="font-headline font-bold text-sm text-foreground">Security</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 space-y-4">
              <div className="flex items-center justify-between p-2 rounded-xl hover:bg-muted/50 transition-colors">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Privacy Mode</Label>
                  <p className="text-[10px] text-muted-foreground">Blur sensitive numbers on dashboard</p>
                </div>
                <Switch 
                  checked={goal.settings?.privacyMode} 
                  onCheckedChange={(val) => updateSettings({ privacyMode: val })} 
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Appearance */}
          <AccordionItem value="appearance" className="glass rounded-2xl border-none px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Sun className="w-5 h-5 text-primary" />
                </div>
                <span className="font-headline font-bold text-sm text-foreground">Appearance</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'light', icon: Sun, label: 'Light' },
                  { id: 'dark', icon: Moon, label: 'Dark' },
                  { id: 'system', icon: Sparkles, label: 'System' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => updateSettings({ theme: mode.id as any })}
                    className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all duration-300 ${
                      goal.settings?.theme === mode.id 
                        ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/10' 
                        : 'glass border-border text-muted-foreground hover:bg-muted/50'
                    }`}
                  >
                    <mode.icon className={`w-6 h-6 ${goal.settings?.theme === mode.id ? 'animate-pulse-subtle' : ''}`} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{mode.label}</span>
                  </button>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="w-full p-4 rounded-2xl border border-primary/20 bg-primary/5 text-primary font-headline font-bold flex items-center justify-center gap-2 mt-8">
          <Smartphone className="w-5 h-5" /> Same ID sync ready
        </div>

        <button
          onClick={handleSignOut}
          className="w-full p-4 rounded-2xl border border-destructive/20 bg-destructive/5 text-destructive font-headline font-bold flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" /> Sign Out
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
