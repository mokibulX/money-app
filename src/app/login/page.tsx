
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { signInAnonymously } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Globe, Lock, AlertCircle, Info } from 'lucide-react';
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
        title: "Initialization Pending", 
        description: "Firebase is still loading. Please wait a moment.",
      });
      return;
    }
    
    setAuthLoading(true);
    try {
      await signInAnonymously(auth);
      toast({ 
        title: "Welcome to Prospera AI", 
        description: "Cloud Sync established successfully!" 
      });
    } catch (error: any) {
      console.error("Auth Error:", error);
      // Specifically handle the API Key invalid error which is a common setup issue
      if (error.code === 'auth/api-key-not-valid' || error.message.includes('api-key')) {
        setConfigError(true);
        toast({ 
          variant: "destructive",
          title: "Firebase Config Required", 
          description: "Your API Key is missing or invalid. Please update src/firebase/config.ts.", 
        });
      } else {
        toast({ 
          variant: "destructive",
          title: "Connection Failed", 
          description: "Check your internet connection and try again.", 
        });
      }
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/5 rounded-full blur-[100px] pointer-events-none translate-y-1/2" />
      
      <div className="w-20 h-20 relative glass rounded-2xl flex items-center justify-center p-2 border-white/10 mb-8 shadow-2xl shadow-primary/20 animate-in zoom-in duration-700">
        {logo && (
          <Image 
            src={logo.imageUrl} 
            alt={logo.description} 
            width={64} 
            height={64} 
            data-ai-hint={logo.imageHint}
            className="object-contain"
          />
        )}
      </div>

      <div className="space-y-2 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
        <h1 className="text-4xl font-headline font-bold text-white tracking-tight">Prospera <span className="text-primary">AI</span></h1>
        <p className="text-muted-foreground text-sm max-w-[280px] mx-auto leading-relaxed">Experience a smarter way to manage expenses with real-time cloud sync.</p>
      </div>

      <div className="w-full max-w-sm space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
        {configError && (
          <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-left animate-in slide-in-from-top-2">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle className="font-bold uppercase tracking-wider text-[10px]">Setup Required</AlertTitle>
            <AlertDescription className="text-[11px] mt-1 leading-relaxed">
              আপনার <strong>API Key</strong> টি সঠিক নয়। দয়া করে Firebase Console থেকে আপনার আসল কী সংগ্রহ করে <code>src/firebase/config.ts</code> ফাইলে বসান।
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-3 gap-4 px-4">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full glass flex items-center justify-center">
              <Lock className="w-5 h-5 text-primary" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">Private</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full glass flex items-center justify-center">
              <Zap className="w-5 h-5 text-yellow-400" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">Smart AI</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full glass flex items-center justify-center">
              <Globe className="w-5 h-5 text-accent" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">Cloud Sync</span>
          </div>
        </div>

        <div className="space-y-4">
          <Button 
            onClick={handleDemoLogin}
            disabled={authLoading}
            className="w-full h-20 rounded-3xl gradient-primary text-background font-black text-xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Sparkles className="w-7 h-7 mr-3 animate-pulse" />
            {authLoading ? 'Connecting Cloud...' : 'Start Demo Experience'}
            <ArrowRight className="w-6 h-6 ml-auto opacity-50 group-hover:translate-x-2 transition-transform" />
          </Button>

          {!configError && (
            <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1.5 opacity-60">
              <Info className="w-3 h-3" /> No setup required for local testing
            </p>
          )}
        </div>

        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.3em] opacity-40 italic">Premium Smart Finance Ledger</p>
      </div>

      <div className="absolute bottom-8 left-0 right-0 px-6">
        <div className="flex items-center justify-center gap-4 text-muted-foreground/30">
          <span className="h-[1px] w-8 bg-current" />
          <span className="text-[8px] uppercase font-bold tracking-widest">Built for Speed & Security</span>
          <span className="h-[1px] w-8 bg-current" />
        </div>
      </div>
    </div>
  );
}
