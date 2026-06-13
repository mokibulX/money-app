"use client";

import { useEffect } from 'react';

export function NativeCacheReset() {
  useEffect(() => {
    const isNativeApp = window.location.protocol === 'capacitor:' || window.location.hostname === 'localhost';
    if (!isNativeApp) return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations()
        .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
        .catch(() => undefined);
    }

    if ('caches' in window) {
      caches.keys()
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => undefined);
    }
  }, []);

  return null;
}
