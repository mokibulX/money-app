
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  OAuthProvider 
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { LogIn, Smartphone } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LoginPage() {
  const { auth } = useAuth();
  const { user, loading } = useUser();
  const router = useRouter();
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');

  useEffect(() => {
    if (user && !loading) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleGoogleLogin = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google Login Error:", error);
    }
  };

  const handleMicrosoftLogin = async () => {
    if (!auth) return;
    const provider = new OAuthProvider('microsoft.com');
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Microsoft Login Error:", error);
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
      
      <div className="w-20 h-20 relative glass rounded-3xl flex items-center justify-center p-3 border-white/10 mb-8 shadow-2xl shadow-primary/20">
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

      <h1 className="text-4xl font-headline font-bold text-white mb-2">Prospera <span className="text-primary">AI</span></h1>
      <p className="text-muted-foreground mb-12 max-w-[280px]">Your smart companion for effortless wealth building and expense tracking.</p>

      <div className="w-full space-y-4 max-w-xs">
        <Button 
          onClick={handleGoogleLogin} 
          variant="outline"
          className="w-full h-14 rounded-2xl glass border-white/10 text-white font-bold flex items-center gap-3 hover:bg-white/5 active:scale-95 transition-all"
        >
          <Image src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width={20} height={20} alt="Google" />
          Continue with Google
        </Button>

        <Button 
          onClick={handleMicrosoftLogin} 
          variant="outline"
          className="w-full h-14 rounded-2xl glass border-white/10 text-white font-bold flex items-center gap-3 hover:bg-white/5 active:scale-95 transition-all"
        >
          <Smartphone className="w-5 h-5 text-blue-400" />
          Continue with Microsoft
        </Button>
      </div>

      <p className="mt-12 text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em]">Secure Cloud Sync Enabled</p>
    </div>
  );
}
