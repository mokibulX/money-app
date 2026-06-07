
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  OAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult,
  signInAnonymously
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogIn, Smartphone, Mail, Phone, Lock, UserPlus, CheckCircle2, UserRound, Sparkles, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const { auth } = useAuth();
  const { user, loading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');

  // Auth State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (user && !loading) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleDemoLogin = async () => {
    if (!auth) return;
    setAuthLoading(true);
    try {
      await signInAnonymously(auth);
      toast({ 
        title: "Demo Started", 
        description: "Welcome! Explore all features as a guest user." 
      });
    } catch (error: any) {
      toast({ title: "Demo Failed", description: error.message, variant: "destructive" });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSocialLogin = async (providerName: 'google' | 'microsoft') => {
    if (!auth) return;
    const provider = providerName === 'google' 
      ? new GoogleAuthProvider() 
      : new OAuthProvider('microsoft.com');
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Welcome!", description: "Successfully logged in." });
    } catch (error: any) {
      toast({ title: "Login Failed", description: error.message, variant: "destructive" });
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setAuthLoading(true);
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
        toast({ title: "Account Created", description: "Welcome to Prospera AI!" });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Signed In", description: "Good to see you again!" });
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePhoneAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setAuthLoading(true);
    try {
      if (!isOtpSent) {
        const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
        const confirmation = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
        setConfirmationResult(confirmation);
        setIsOtpSent(true);
        toast({ title: "OTP Sent", description: "Check your messages." });
      } else {
        await confirmationResult?.confirm(otp);
        toast({ title: "Verified", description: "Login successful." });
      }
    } catch (error: any) {
      toast({ title: "Phone Auth Error", description: error.message, variant: "destructive" });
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
      
      <div className="w-16 h-16 relative glass rounded-2xl flex items-center justify-center p-2 border-white/10 mb-6 shadow-2xl shadow-primary/20">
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

      <h1 className="text-3xl font-headline font-bold text-white mb-2 tracking-tight">Prospera <span className="text-primary">AI</span></h1>
      <p className="text-xs text-muted-foreground mb-8 max-w-[240px]">Smart demo experience for effortless wealth tracking.</p>

      <div className="w-full max-w-sm space-y-6">
        {/* Main Demo Action */}
        <Button 
          onClick={handleDemoLogin}
          disabled={authLoading}
          className="w-full h-16 rounded-2xl gradient-primary text-background font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all group"
        >
          <Sparkles className="w-6 h-6 mr-2 animate-pulse" />
          Start Demo Now
          <ArrowRight className="w-5 h-5 ml-auto opacity-50 group-hover:translate-x-1 transition-transform" />
        </Button>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/5"></span>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
            <span className="bg-background px-4">Or sign in with account</span>
          </div>
        </div>

        <Tabs defaultValue="social" className="w-full">
          <TabsList className="grid grid-cols-3 glass border-white/5 mb-6 rounded-xl h-10 p-1">
            <TabsTrigger value="social" className="rounded-lg text-[9px] font-bold uppercase">Social</TabsTrigger>
            <TabsTrigger value="email" className="rounded-lg text-[9px] font-bold uppercase">Email</TabsTrigger>
            <TabsTrigger value="phone" className="rounded-lg text-[9px] font-bold uppercase">Phone</TabsTrigger>
          </TabsList>

          <TabsContent value="social" className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
            <Button onClick={() => handleSocialLogin('google')} variant="outline" className="w-full h-12 rounded-xl glass border-white/10 text-white font-bold gap-3">
              <Image src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width={18} height={18} alt="Google" />
              Google Login
            </Button>
            <Button onClick={() => handleSocialLogin('microsoft')} variant="outline" className="w-full h-12 rounded-xl glass border-white/10 text-white font-bold gap-3">
              <Smartphone className="w-4 h-4 text-blue-400" />
              Microsoft Login
            </Button>
          </TabsContent>

          <TabsContent value="email" className="animate-in fade-in slide-in-from-bottom-2">
            <form onSubmit={handleEmailAuth} className="space-y-3 text-left">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="email" 
                  placeholder="Email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 glass border-white/5 pl-12 rounded-xl text-white"
                  required
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="password" 
                  placeholder="Password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 glass border-white/5 pl-12 rounded-xl text-white"
                  required
                />
              </div>
              <Button type="submit" disabled={authLoading} className="w-full h-12 rounded-xl gradient-primary font-bold uppercase text-[10px]">
                {isRegistering ? 'Create Account' : 'Sign In'}
              </Button>
              <button 
                type="button"
                onClick={() => setIsRegistering(!isRegistering)}
                className="w-full text-[9px] uppercase font-bold text-primary tracking-widest hover:underline mt-2 text-center"
              >
                {isRegistering ? 'Already have account? Sign In' : 'Need an account? Sign Up'}
              </button>
            </form>
          </TabsContent>

          <TabsContent value="phone" className="animate-in fade-in slide-in-from-bottom-2">
            <form onSubmit={handlePhoneAuth} className="space-y-3 text-left">
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="tel" 
                  placeholder="+91 00000 00000" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="h-12 glass border-white/5 pl-12 rounded-xl text-white"
                  required
                />
              </div>
              
              {isOtpSent && (
                <Input 
                  placeholder="6-digit OTP" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="h-12 glass border-accent/20 rounded-xl text-white text-center text-xl tracking-[0.5em]"
                  maxLength={6}
                  required
                />
              )}

              <div id="recaptcha-container"></div>

              <Button type="submit" disabled={authLoading} className="w-full h-12 rounded-xl gradient-primary font-bold uppercase text-[10px]">
                {isOtpSent ? 'Verify OTP' : 'Send OTP'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>

      <p className="mt-12 text-[9px] text-muted-foreground uppercase font-black tracking-[0.2em]">Secure Cloud Demo Sync</p>
    </div>
  );
}
