import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { AdminTabs } from '@/features/admin/components/admin-tabs';

/**
 * Отдельная оболочка для админ-панели — вне мобильного шелла с нижней
 * навигацией, так как это не часть ежедневного сценария пользователя.
 *
 * TODO: middleware сейчас проверяет только наличие сессии (см.
 * PROTECTED_PREFIXES в src/shared/lib/supabase/middleware.ts), а не роль.
 * Перед продакшеном нужно добавить проверку role === 'admin' — здесь
 * и/или на уровне RLS-политик в Supabase.
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pb-10 pt-6">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900">Админ-панель</h1>
          <Link
            href="/dashboard"
            className="flex items-center gap-1 text-xs text-slate-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            В приложение
          </Link>
        </div>
        <AdminTabs />
        {children}
      </div>
    </div>
  );
}
