'use client';

import { useMemo, useState } from 'react';

import { contentTypeLabels, mockAdminContent, type AdminContentItem } from '../mock-data';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const FILTERS = [
  { value: 'all', label: 'Все' },
  { value: 'published', label: 'Опубликовано' },
  { value: 'draft', label: 'Черновики' },
] as const;

type Filter = (typeof FILTERS)[number]['value'];

export function ContentTable() {
  const [filter, setFilter] = useState<Filter>('all');

  const items = useMemo(
    () =>
      filter === 'all'
        ? mockAdminContent
        : mockAdminContent.filter((item) => item.status === filter),
    [filter],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
              filter === f.value ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <ContentRow key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}

function ContentRow({ item }: { item: AdminContentItem }) {
  return (
    <Card className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-900">{item.title}</p>
        <div className="mt-1 flex items-center gap-2">
          <Badge variant="neutral">{contentTypeLabels[item.type]}</Badge>
          <span className="text-xs text-slate-400">Обновлено {item.updatedAt}</span>
        </div>
      </div>
      <Badge variant={item.status === 'published' ? 'default' : 'warning'}>
        {item.status === 'published' ? 'опубликовано' : 'черновик'}
      </Badge>
    </Card>
  );
}
