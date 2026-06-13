import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FinanceProvider } from '@/lib/store';
import { PWARegister } from '@/components/PWARegister';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { AuthGate } from '@/components/AuthGate';
import { NativeCacheReset } from '@/components/NativeCacheReset';

export const metadata: Metadata = {
  title: 'Money Limiter',
  description: 'A premium income and expense limiter with multi-device sync.',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Money Limiter',
  },
};

export const viewport: Viewport = {
  themeColor: '#06121d',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background selection:bg-primary/20">
        <FirebaseClientProvider>
          <FinanceProvider>
            <NativeCacheReset />
            <PWARegister />
            <AuthGate>
              <main className="min-h-screen max-w-lg mx-auto relative shadow-2xl shadow-primary/5 border-x border-border/50">
                {children}
              </main>
            </AuthGate>
            <Toaster />
          </FinanceProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
