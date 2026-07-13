import type { Metadata } from 'next';

import { UsersTable } from '@/features/admin/components/users-table';
import { getAdminUsers } from '@/server/services/admin.service';

export const metadata: Metadata = { title: 'Админ-панель · Пользователи' };

// Реальные запросы к БД — не должна пререндериться на этапе сборки,
// см. тот же комментарий на /admin/textbooks.
export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const users = await getAdminUsers();
  return <UsersTable users={users} />;
}
