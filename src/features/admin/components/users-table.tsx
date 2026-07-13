'use client';

import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import type { AdminUserView } from '@/server/services/admin.service';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { formatDate } from '@/shared/lib/utils';

export function UsersTable({ users: allUsers }: { users: AdminUserView[] }) {
  const [query, setQuery] = useState('');

  const users = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allUsers;
    return allUsers.filter(
      (u) => u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  }, [allUsers, query]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по имени или email…"
          className="pl-9"
        />
      </div>

      <p className="text-xs text-slate-400">
        {users.length} {users.length === 1 ? 'пользователь' : 'пользователей'}
      </p>

      <div className="flex flex-col gap-2">
        {users.map((user) => (
          <Card key={user.id} className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-slate-900">{user.displayName}</p>
                {user.role === 'ADMIN' ? <Badge>admin</Badge> : null}
              </div>
              <p className="text-xs text-slate-400">{user.email}</p>
              <p className="mt-1 text-xs text-slate-400">
                Регистрация: {formatDate(user.joinedAt)} · серия: {user.streak} дн.
              </p>
            </div>
          </Card>
        ))}
        {users.length === 0 ? (
          <Card className="py-8 text-center text-sm text-slate-400">
            Ничего не найдено
          </Card>
        ) : null}
      </div>
    </div>
  );
}
