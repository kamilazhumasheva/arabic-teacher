import type { Metadata } from 'next';

import { ContentTable } from '@/features/admin/components/content-table';

export const metadata: Metadata = { title: 'Админ-панель · Контент' };

export default function AdminContentPage() {
  return <ContentTable />;
}
