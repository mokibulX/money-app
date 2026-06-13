'use client';

import { useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { useAuth } from '../provider';

export function useUser() {
  const { auth } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setUser(null);
      setLoading(false);
      return;
    }

    const fallbackTimer = window.setTimeout(() => {
      setLoading(false);
    }, 3500);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      window.clearTimeout(fallbackTimer);
      setUser(user);
      setLoading(false);
    });

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, [auth]);

  return { user, loading };
}
