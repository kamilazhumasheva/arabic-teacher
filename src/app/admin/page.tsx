import type { Metadata } from 'next';
import { BookOpen, Flame, Layers, Users } from 'lucide-react';

import { getAdminStats, getAdminUsers } from '@/server/services/admin.service';
import { Card } from '@/shared/ui/card';
import { formatDate } from '@/shared/lib/utils';

export const metadata: Metadata = { title: 'Админ-панель · Обзор' };

// Реальные запросы к БД — не должна пререндериться на этапе сборки,
// см. тот же комментарий на /admin/textbooks.
export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const [stats, users] = await Promise.all([getAdminStats(), getAdminUsers()]);
  const recentUsers = users.slice(0, 4);

  const statItems = [
    { icon: Users, label: 'Всего пользователей', value: stats.totalUsers },
    { icon: Flame, label: 'Активны сегодня', value: stats.activeToday },
    { icon: Layers, label: 'Слов в базе', value: stats.wordsInDb },
    { icon: BookOpen, label: 'Уроков в курсах', value: stats.lessonsPublished },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5">
        {statItems.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex flex-col gap-1.5">
            <Icon className="text-brand-500 h-4 w-4" />
            <p className="text-xl font-semibold text-slate-900">{value}</p>
            <p className="text-xs text-slate-400">{label}</p>
          </Card>
        ))}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">
          Недавно зарегистрировались
        </p>
        <div className="flex flex-col gap-2">
          {recentUsers.length === 0 ? (
            <Card className="py-6 text-center text-sm text-slate-400">
              Пока никого нет
            </Card>
          ) : (
            recentUsers.map((user) => (
              <Card key={user.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-medium text-slate-900">{user.displayName}</p>
                  <p className="text-xs text-slate-400">{user.email}</p>
                </div>
                <span className="text-xs text-slate-400">
                  {formatDate(user.joinedAt)}
                </span>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
