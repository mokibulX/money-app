"use client";

import { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { ArrowRight, Lock, Mail, Smartphone, UserRound, Wifi } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/firebase';
import { isFirebaseConfigured } from '@/firebase/config';
import { PlaceHolderImages } from '@/lib/placeholder-images';

type AuthMode = 'login' | 'signup';

function authMessage(code?: string) {
  if (code === 'auth/configuration-not-found') {
    return 'Firebase Authentication is not set up yet. Enable Authentication and Email/Password in Firebase Console.';
  }
  if (code === 'auth/operation-not-allowed') return 'Firebase Email/Password is not enabled yet.';
  if (code === 'auth/email-already-in-use') return 'This email already has an account. Use Login.';
  if (code === 'auth/invalid-email') return 'Email address is not valid.';
  if (code === 'auth/weak-password') return 'Password is too weak. Use at least 6 characters.';
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/user-not-found') {
    return 'Wrong email or password.';
  }
  if (code === 'auth/network-request-failed') return 'No internet connection. Connect internet and try again.';
  return 'Request failed. Check internet connection and try again.';
}

export function AuthScreen({ initialMode = 'login' }: { initialMode?: AuthMode }) {
  const { auth } = useAuth();
  const logo = PlaceHolderImages.find(img => img.id === 'app-logo');
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setError('');
    setStatus('Checking details...');

    if (!auth || !isFirebaseConfigured) {
      setStatus('');
      setError('Firebase config is missing. Rebuild the APK with Firebase config.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!emailLooksValid || password.length < 6 || (mode === 'signup' && cleanName.length < 2)) {
      setStatus('');
      setError(mode === 'signup'
        ? 'Name, valid email, and 6+ character password are required.'
        : 'Enter a valid email and 6+ character password.');
      return;
    }

    setSubmitting(true);
    setStatus(mode === 'signup' ? 'Creating account...' : 'Logging in...');

    try {
      if (mode === 'signup') {
        const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(credential.user, { displayName: cleanName });
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      }

      setStatus('Success. Opening your dashboard...');
      window.setTimeout(() => window.location.replace('/'), 300);
    } catch (requestError: any) {
      setStatus('');
      setError(authMessage(requestError?.code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-[120px] pointer-events-none translate-y-1/2 -translate-x-1/2" />

      <div className="w-24 h-24 relative glass rounded-3xl flex items-center justify-center p-3 border-white/10 mb-8 shadow-2xl shadow-primary/20">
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

      <div className="space-y-3 mb-8">
        <h1 className="text-4xl font-headline font-bold text-foreground tracking-tighter">Money <span className="text-primary">Limiter</span></h1>
        <p className="text-muted-foreground text-sm max-w-[320px] mx-auto leading-relaxed">
          Same email, same income and expenses on every phone.
        </p>
      </div>

      <div className="w-full max-w-sm glass rounded-3xl p-5 space-y-5 text-left">
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); setStatus(''); }}
            className={`rounded-xl py-3 text-xs font-black uppercase tracking-widest transition-all active:scale-95 ${mode === 'login' ? 'gradient-primary text-background' : 'text-muted-foreground'}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); setStatus(''); }}
            className={`rounded-xl py-3 text-xs font-black uppercase tracking-widest transition-all active:scale-95 ${mode === 'signup' ? 'gradient-primary text-background' : 'text-muted-foreground'}`}
          >
            Signup
          </button>
        </div>

        {error && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive leading-relaxed">
            {error}
          </div>
        )}
        {status && (
          <div className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-xs text-primary leading-relaxed">
            {status}
          </div>
        )}

        {mode === 'signup' && (
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Name</label>
            <div className="relative">
              <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="example: Rahim"
                className="flex h-14 w-full rounded-2xl border border-border bg-background/60 pl-11 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                autoComplete="name"
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="example: rahim@gmail.com"
              className="flex h-14 w-full rounded-2xl border border-border bg-background/60 pl-11 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              autoComplete="email"
              inputMode="email"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="minimum 6 characters"
              className="flex h-14 w-full rounded-2xl border border-border bg-background/60 pl-11 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="w-full h-16 rounded-2xl gradient-primary text-background font-black text-lg shadow-xl shadow-primary/20 inline-flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70"
        >
          {submitting ? 'Please wait...' : mode === 'signup' ? 'Create Account' : 'Login'}
          <ArrowRight className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-primary/10 p-3">
            <Wifi className="mx-auto mb-1 h-4 w-4 text-primary" />
            <p className="text-[9px] uppercase tracking-widest text-muted-foreground">Online Sync</p>
          </div>
          <div className="rounded-2xl bg-accent/10 p-3">
            <Smartphone className="mx-auto mb-1 h-4 w-4 text-accent" />
            <p className="text-[9px] uppercase tracking-widest text-muted-foreground">Multi Phone</p>
          </div>
        </div>
      </div>
    </div>
  );
}
