import type { Metadata } from 'next';

import { ReadingList } from '@/features/reading/components/reading-list';
import { getReadingPassages } from '@/server/services/reading.service';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Чтение' };

// Реальные запросы к БД — не должна пререндериться на этапе сборки, где
// DATABASE_URL может быть ещё не настроен (см. тот же комментарий на
// /admin/textbooks).
export const dynamic = 'force-dynamic';

export default async function ReadingPage() {
  const passages = await getReadingPassages();

  return (
    <div>
      <PageHeader title="Чтение" subtitle="Короткие тексты для практики" />
      <ReadingList passages={passages} />
    </div>
  );
}
