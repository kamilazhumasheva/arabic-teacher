import type { Metadata } from 'next';
import { BookOpen, Flame, Layers, Users } from 'lucide-react';

import { mockAdminStats, mockAdminUsers } from '@/features/admin/mock-data';
import { Card } from '@/shared/ui/card';

export const metadata: Metadata = { title: 'Админ-панель · Обзор' };

const STAT_ITEMS = [
  { icon: Users, label: 'Всего пользователей', value: mockAdminStats.totalUsers },
  { icon: Flame, label: 'Активны сегодня', value: mockAdminStats.activeToday },
  { icon: Layers, label: 'Слов в базе', value: mockAdminStats.wordsInDb },
  { icon: BookOpen, label: 'Уроков опубликовано', value: mockAdminStats.lessonsPublished },
];

export default function AdminOverviewPage() {
  const recentUsers = mockAdminUsers.slice(0, 4);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5">
        {STAT_ITEMS.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex flex-col gap-1.5">
            <Icon className="h-4 w-4 text-brand-500" />
            <p className="text-xl font-semibold text-slate-900">{value}</p>
            <p className="text-xs text-slate-400">{label}</p>
          </Card>
        ))}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">Недавно зарегистрировались</p>
        <div className="flex flex-col gap-2">
          {recentUsers.map((user) => (
            <Card key={user.id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="text-sm font-medium text-slate-900">{user.displayName}</p>
                <p className="text-xs text-slate-400">{user.email}</p>
              </div>
              <span className="text-xs text-slate-400">{user.joinedAt}</span>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
