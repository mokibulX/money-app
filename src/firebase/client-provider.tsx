'use client';

import React, { useMemo } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { firebaseConfig } from './config';
import { FirebaseProvider } from './provider';

export const FirebaseClientProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  // Use useMemo to ensure Firebase is only initialized once on the client
  // and we don't accidentally try to initialize it during SSR pre-render
  const services = useMemo(() => {
    // Only execute on client
    if (typeof window === 'undefined') return { firebaseApp: null, firestore: null, auth: null };
    
    try {
      const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
      const db = getFirestore(app);
      const authInstance = getAuth(app);
      return { firebaseApp: app, firestore: db, auth: authInstance };
    } catch (error) {
      console.error('Firebase initialization failed', error);
      return { firebaseApp: null, firestore: null, auth: null };
    }
  }, []);

  if (!services.firebaseApp) return <>{children}</>;

  return (
    <FirebaseProvider 
      firebaseApp={services.firebaseApp} 
      firestore={services.firestore!} 
      auth={services.auth!}
    >
      {children}
    </FirebaseProvider>
  );
};
