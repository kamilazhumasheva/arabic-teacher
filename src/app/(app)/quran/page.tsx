import type { Metadata } from 'next';

import { QuranList } from '@/features/quran/components/quran-list';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Коран' };

export default function QuranPage() {
  return (
    <div>
      <PageHeader title="Коран" subtitle="Чтение и разбор аятов" />
      <QuranList />
    </div>
  );
}
