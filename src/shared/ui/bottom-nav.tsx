'use client';

import { BookMarked, BookOpen, Home, MoreHorizontal, RotateCw } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/shared/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Главная', icon: Home },
  { href: '/lesson', label: 'Урок', icon: BookOpen },
  { href: '/review', label: 'Повтор', icon: RotateCw },
  { href: '/vocabulary', label: 'Словарь', icon: BookMarked },
  { href: '/more', label: 'Ещё', icon: MoreHorizontal },
] as const;

/**
 * Основной набор из 5 пунктов покрывает ежедневный цикл (урок -> повторение
 * -> словарь). Чтение, грамматика, чат и настройки — на экране «Ещё»,
 * чтобы не перегружать нижнюю панель на маленьком экране.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-10 mx-auto flex w-full max-w-md border-t border-slate-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      aria-label="Основная навигация"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active =
          pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px]',
              active ? 'text-brand-600' : 'text-slate-400',
            )}
          >
            <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
            <span className={active ? 'font-medium' : ''}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
