import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { redirect } from 'next/navigation';

import { AdminTabs } from '@/features/admin/components/admin-tabs';
import { isAdmin } from '@/server/services/auth.service';
import { createClient } from '@/shared/lib/supabase/server';

/**
 * Отдельная оболочка для админ-панели — вне мобильного шелла с нижней
 * навигацией, так как это не часть ежедневного сценария пользователя.
 *
 * Доступ ограничен ролью ADMIN (см. src/server/services/auth.service.ts).
 * Проверка сессии здесь дублирует middleware (защита в глубину, см.
 * docs/AUTH.md) — без неё TypeScript не сузил бы user до non-null для
 * последующей проверки роли.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }
  if (!(await isAdmin(user.id))) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pt-6 pb-10">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900">Админ-панель</h1>
          <Link
            href="/dashboard"
            className="flex items-center gap-1 text-xs text-slate-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />В приложение
          </Link>
        </div>
        <AdminTabs />
        {children}
      </div>
    </div>
  );
}
