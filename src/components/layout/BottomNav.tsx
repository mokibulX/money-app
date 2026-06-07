
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PieChart, History, User, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFinance } from '@/lib/store';
import { translations } from '@/lib/translations';

export function BottomNav() {
  const pathname = usePathname();
  const { goal } = useFinance();
  const t = translations[goal.language || 'en'];

  const navItems = [
    { label: t.home || 'Home', icon: Home, href: '/' },
    { label: t.analytics || 'Analytics', icon: PieChart, href: '/analytics' },
    { label: t.add || 'Add', icon: PlusCircle, href: '/add', isFab: true },
    { label: t.history || 'History', icon: History, href: '/transactions' },
    { label: t.profile || 'Profile', icon: User, href: '/profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-6 px-4">
      <div className="w-full max-w-lg glass-darker rounded-2xl flex items-center justify-around py-3 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          if (item.isFab) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative -top-10 flex flex-col items-center group"
              >
                <div className="w-16 h-16 rounded-full gradient-primary shadow-lg shadow-primary/30 flex items-center justify-center transition-transform active:scale-90 group-hover:scale-110">
                  <Icon className="w-8 h-8 text-background fill-current" />
                </div>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors relative px-4 py-2 rounded-xl",
                isActive ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5px]")} />
              <span className="text-[10px] font-medium uppercase tracking-widest">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
