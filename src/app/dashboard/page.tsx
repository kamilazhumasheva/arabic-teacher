import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { LogoutButton } from '@/features/auth/components/logout-button';
import { createClient } from '@/shared/lib/supabase/server';

export const metadata: Metadata = { title: 'Личный кабинет' };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Middleware уже защищает этот маршрут, но проверка здесь — это защита
  // в глубину на случай, если matcher middleware когда-нибудь изменится.
  if (!user) {
    redirect('/login');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-4 px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-brand-900">
          Личный кабинет
        </h1>
        <LogoutButton />
      </div>
      <p className="text-slate-600">Вы вошли как {user.email}.</p>
      {/* TODO(Фаза 5): сводка прогресса, серия дней, рекомендованные повторения. */}
    </main>
  );
}
