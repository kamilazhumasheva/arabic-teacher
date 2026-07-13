import type { Metadata } from 'next';

import { QuranList } from '@/features/quran/components/quran-list';
import { getSurahs } from '@/server/services/quran.service';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Коран' };

// Реальные запросы к БД — не должна пререндериться на этапе сборки, где
// DATABASE_URL может быть ещё не настроен (см. тот же комментарий на
// /admin/textbooks).
export const dynamic = 'force-dynamic';

export default async function QuranPage() {
  const surahs = await getSurahs();

  return (
    <div>
      <PageHeader title="Коран" subtitle="Чтение и разбор аятов" />
      <QuranList surahs={surahs} />
    </div>
  );
}
