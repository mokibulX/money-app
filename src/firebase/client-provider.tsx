'use client';

import React, { useMemo } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { firebaseConfig } from './config';
import { FirebaseProvider } from './provider';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export const FirebaseClientProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  // Use useMemo to ensure Firebase is only initialized once on the client
  // and we don't accidentally try to initialize it during SSR pre-render
  const services = useMemo(() => {
    // Only execute on client
    if (typeof window === 'undefined') return { firebaseApp: null, firestore: null, auth: null };
    
    // Check if any Firebase app is already initialized
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    const db = getFirestore(app);
    const authInstance = getAuth(app);
    return { firebaseApp: app, firestore: db, auth: authInstance };
  }, []);

  if (!services.firebaseApp) return <>{children}</>;

  return (
    <FirebaseProvider 
      firebaseApp={services.firebaseApp} 
      firestore={services.firestore!} 
      auth={services.auth!}
    >
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
};
