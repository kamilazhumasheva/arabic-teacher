'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/shared/lib/utils';

const TABS = [
  { href: '/admin', label: 'Обзор' },
  { href: '/admin/users', label: 'Пользователи' },
  { href: '/admin/content', label: 'Контент' },
  { href: '/admin/textbooks', label: 'Учебники' },
] as const;

export function AdminTabs() {
  const pathname = usePathname();

  return (
    <div className="mb-5 flex gap-1 rounded-full bg-slate-100 p-1">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'flex-1 rounded-full py-2 text-center text-xs font-medium transition-colors',
              active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
