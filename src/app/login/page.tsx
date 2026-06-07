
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
import { LogIn, Smartphone, Mail, Phone, Lock, UserPlus, CheckCircle2, UserRound, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const { auth } = useAuth();
  const { user, loading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');

  // Email/Password State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // Phone Auth State
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isOtpSent, setIsOtpSent] = useState(false);

  useEffect(() => {
    if (user && !loading) {
      router.push('/');
    }
  }, [user, loading, router]);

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

  const handleGuestLogin = async () => {
    if (!auth) return;
    try {
      await signInAnonymously(auth);
      toast({ 
        title: "Welcome Guest!", 
        description: "You are exploring as a guest. Data will be saved to this temporary account." 
      });
    } catch (error: any) {
      toast({ title: "Guest Login Failed", description: error.message, variant: "destructive" });
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
        toast({ title: "Account Created", description: "Welcome to Prospera AI!" });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Signed In", description: "Good to see you again!" });
      }
    } catch (error: any) {
      toast({ title: "Authentication Error", description: error.message, variant: "destructive" });
    }
  };

  const handlePhoneAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;

    try {
      if (!isOtpSent) {
        const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible'
        });
        const confirmation = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
        setConfirmationResult(confirmation);
        setIsOtpSent(true);
        toast({ title: "OTP Sent", description: "Please check your messages." });
      } else {
        await confirmationResult?.confirm(otp);
        toast({ title: "Verified", description: "Phone authentication successful." });
      }
    } catch (error: any) {
      toast({ title: "Phone Auth Error", description: error.message, variant: "destructive" });
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/5 rounded-full blur-[100px] pointer-events-none translate-y-1/2" />
      
      <div className="w-16 h-16 relative glass rounded-2xl flex items-center justify-center p-2 border-white/10 mb-6 shadow-2xl shadow-primary/20 animate-in zoom-in duration-700">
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
      <p className="text-xs text-muted-foreground mb-10 max-w-[240px]">Smart companion for effortless wealth building and tracking.</p>

      <div className="w-full max-w-sm space-y-6">
        <Tabs defaultValue="social" className="w-full">
          <TabsList className="grid grid-cols-3 glass border-white/5 mb-8 rounded-xl h-12 p-1">
            <TabsTrigger value="social" className="rounded-lg text-[10px] font-bold uppercase tracking-tighter transition-all data-[state=active]:bg-primary/10">Social</TabsTrigger>
            <TabsTrigger value="email" className="rounded-lg text-[10px] font-bold uppercase tracking-tighter transition-all data-[state=active]:bg-primary/10">Email</TabsTrigger>
            <TabsTrigger value="phone" className="rounded-lg text-[10px] font-bold uppercase tracking-tighter transition-all data-[state=active]:bg-primary/10">Phone</TabsTrigger>
          </TabsList>

          <TabsContent value="social" className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <Button 
              onClick={() => handleSocialLogin('google')} 
              variant="outline"
              className="w-full h-14 rounded-2xl glass border-white/10 text-white font-bold flex items-center gap-3 hover:bg-white/5 active:scale-95 transition-all"
            >
              <Image src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width={20} height={20} alt="Google" />
              Continue with Google
            </Button>
            <Button 
              onClick={() => handleSocialLogin('microsoft')} 
              variant="outline"
              className="w-full h-14 rounded-2xl glass border-white/10 text-white font-bold flex items-center gap-3 hover:bg-white/5 active:scale-95 transition-all"
            >
              <Smartphone className="w-5 h-5 text-blue-400" />
              Continue with Microsoft
            </Button>
          </TabsContent>

          <TabsContent value="email" className="animate-in fade-in slide-in-from-bottom-2">
            <form onSubmit={handleEmailAuth} className="space-y-4 text-left">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    type="email" 
                    placeholder="name@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-14 glass border-white/5 pl-12 rounded-2xl text-white focus:ring-primary"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    type="password" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-14 glass border-white/5 pl-12 rounded-2xl text-white focus:ring-primary"
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full h-14 rounded-2xl gradient-primary font-black uppercase tracking-widest text-xs mt-2 shadow-lg shadow-primary/20 active:scale-95 transition-all">
                {isRegistering ? <UserPlus className="w-4 h-4 mr-2" /> : <LogIn className="w-4 h-4 mr-2" />}
                {isRegistering ? 'Create Account' : 'Sign In'}
              </Button>
              <button 
                type="button"
                onClick={() => setIsRegistering(!isRegistering)}
                className="w-full text-[10px] uppercase font-bold text-primary tracking-widest hover:underline mt-4 text-center"
              >
                {isRegistering ? 'Already have an account? Sign In' : 'New here? Create an Account'}
              </button>
            </form>
          </TabsContent>

          <TabsContent value="phone" className="animate-in fade-in slide-in-from-bottom-2">
            <form onSubmit={handlePhoneAuth} className="space-y-4 text-left">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Phone Number (with code)</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    type="tel" 
                    placeholder="+91 98765 43210" 
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="h-14 glass border-white/5 pl-12 rounded-2xl text-white focus:ring-primary"
                    required
                  />
                </div>
              </div>
              
              {isOtpSent && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-4 duration-500">
                  <Label className="text-[10px] uppercase font-bold text-accent ml-1">Verification Code</Label>
                  <Input 
                    placeholder="Enter 6-digit OTP" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="h-14 glass border-accent/20 rounded-2xl text-white text-center text-xl tracking-[0.5em]"
                    maxLength={6}
                    required
                  />
                </div>
              )}

              <div id="recaptcha-container"></div>

              <Button type="submit" className="w-full h-14 rounded-2xl gradient-primary font-black uppercase tracking-widest text-xs mt-2 shadow-lg shadow-primary/20 active:scale-95 transition-all">
                {isOtpSent ? <CheckCircle2 className="w-4 h-4 mr-2" /> : <Smartphone className="w-4 h-4 mr-2" />}
                {isOtpSent ? 'Verify & Continue' : 'Send OTP'}
              </Button>
              
              {isOtpSent && (
                <button 
                  type="button"
                  onClick={() => setIsOtpSent(false)}
                  className="w-full text-[10px] uppercase font-bold text-muted-foreground tracking-widest hover:underline mt-4 text-center"
                >
                  Edit phone number
                </button>
              )}
            </form>
          </TabsContent>
        </Tabs>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/5"></span>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
            <span className="bg-background px-4">Or explore anonymously</span>
          </div>
        </div>

        <Button 
          onClick={handleGuestLogin}
          variant="ghost"
          className="w-full h-14 rounded-2xl glass border-white/5 text-white/60 font-bold flex items-center justify-center gap-3 hover:bg-white/5 hover:text-white active:scale-95 transition-all group"
        >
          <UserRound className="w-5 h-5 group-hover:text-primary transition-colors" />
          Continue as Guest
          <Sparkles className="w-4 h-4 text-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Button>
      </div>

      <p className="mt-12 text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Secure Cloud Sync Enabled</p>
    </div>
  );
}
