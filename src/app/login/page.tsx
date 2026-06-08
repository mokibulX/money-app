"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Globe, Lock, AlertCircle, Info, Cloud } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function LoginPage() {
  const { auth } = useAuth();
  const { user, loading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [authLoading, setAuthLoading] = useState(false);
  const [configError, setConfigError] = useState(false);
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');

  useEffect(() => {
    if (user && !loading) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleDemoLogin = async () => {
    if (!auth) {
      toast({ 
        title: "Initializing...", 
        description: "Firebase engine is starting up. Please try again in 2 seconds.",
      });
      return;
    }
    
    setAuthLoading(true);
    try {
      await signInAnonymously(auth);
      toast({ 
        title: "Connection Success", 
        description: "Cloud Sync established! Welcome to Prospera AI." 
      });
    } catch (error: any) {
      console.error("Auth Error:", error);
      // Catch Invalid API Key error
      if (error.code === 'auth/api-key-not-valid' || error.message.includes('api-key')) {
        setConfigError(true);
        toast({ 
          variant: "destructive",
          title: "Setup Needed", 
          description: "Firebase API Key is missing or invalid in config.ts", 
        });
      } else {
        toast({ 
          variant: "destructive",
          title: "Connection Failed", 
          description: "Could not connect to Firebase. Check your internet." 
        });
      }
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-[120px] pointer-events-none translate-y-1/2 -translate-x-1/2" />
      
      <div className="w-24 h-24 relative glass rounded-3xl flex items-center justify-center p-3 border-white/10 mb-10 shadow-2xl shadow-primary/20 animate-in zoom-in duration-700">
        {logo && (
          <Image 
            src={logo.imageUrl} 
            alt={logo.description} 
            width={80} 
            height={80} 
            data-ai-hint={logo.imageHint}
            className="object-contain"
          />
        )}
      </div>

      <div className="space-y-3 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
        <h1 className="text-5xl font-headline font-bold text-white tracking-tighter">Prospera <span className="text-primary">AI</span></h1>
        <p className="text-muted-foreground text-sm max-w-[300px] mx-auto leading-relaxed">The ultimate smart ledger with real-time cloud synchronization.</p>
      </div>

      <div className="w-full max-w-sm space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
        {configError && (
          <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-left">
            <AlertCircle className="h-5 w-5" />
            <AlertTitle className="font-bold uppercase tracking-wider text-[10px]">Action Required</AlertTitle>
            <AlertDescription className="text-[11px] mt-2 leading-relaxed">
              আপনার <strong>Firebase API Key</strong> টি সঠিক নয়। দয়া করে <code>src/firebase/config.ts</code> ফাইলে আপনার প্রজেক্টের আসল ক্রেডেনশিয়াল বসান।
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-3 gap-6">
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center border-white/5 shadow-lg">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">Private</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center border-white/5 shadow-lg">
              <Zap className="w-6 h-6 text-yellow-400" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">Smart AI</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center border-white/5 shadow-lg">
              <Cloud className="w-6 h-6 text-accent" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">Cloud Sync</span>
          </div>
        </div>

        <div className="space-y-4">
          <Button 
            onClick={handleDemoLogin}
            disabled={authLoading}
            className="w-full h-20 rounded-[2rem] gradient-primary text-background font-black text-xl shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all group relative overflow-hidden border-none"
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Sparkles className="w-7 h-7 mr-3 animate-pulse" />
            {authLoading ? 'Connecting Cloud...' : 'Start Demo Experience'}
            <ArrowRight className="w-6 h-6 ml-auto opacity-50 group-hover:translate-x-2 transition-transform" />
          </Button>

          <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-2 opacity-50">
            <Info className="w-3 h-3" /> Anonymous Cloud Profile will be created
          </p>
        </div>
      </div>

      <div className="absolute bottom-10 left-0 right-0 px-6">
        <div className="flex items-center justify-center gap-6 text-muted-foreground/20">
          <span className="h-[1px] w-12 bg-current" />
          <span className="text-[9px] uppercase font-black tracking-[0.4em]">Premium Smart Finance</span>
          <span className="h-[1px] w-12 bg-current" />
        </div>
      </div>
    </div>
  );
}
