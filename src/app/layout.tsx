
import type {Metadata, Viewport} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FinanceProvider } from '@/lib/store';
import { FirebaseClientProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'Prospera AI | Smart Expense Planner',
  description: 'A modern, premium-quality personal finance and smart budget planner.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Prospera AI',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#090a0f',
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="manifest" href="/manifest.webmanifest" />
      </head>
      <body className="font-body antialiased bg-background overflow-x-hidden selection:bg-primary/20">
        <FirebaseClientProvider>
          <FinanceProvider>
            <main className="min-h-screen pb-24 max-w-lg mx-auto relative shadow-2xl shadow-primary/5 border-x border-border/50">
              {children}
            </main>
            <Toaster />
          </FinanceProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
