"use client";

import { usePathname } from 'next/navigation';
import { useUser } from '@/firebase';
import { AuthScreen } from '@/components/AuthScreen';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useUser();
  const isSignupPage = pathname === '/signup';
  const isLoginPage = pathname === '/login';

  if (isLoginPage) return <AuthScreen initialMode="login" />;
  if (isSignupPage) return <AuthScreen initialMode="signup" />;
  if (!user) return <AuthScreen initialMode="login" />;

  return <>{children}</>;
}
