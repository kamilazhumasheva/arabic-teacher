import type { Metadata } from 'next';

import { GrammarList } from '@/features/grammar/components/grammar-list';
import { getGrammarTopics } from '@/server/services/grammar.service';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Грамматика' };

// Реальные запросы к БД — не должна пререндериться на этапе сборки, где
// DATABASE_URL может быть ещё не настроен (см. тот же комментарий на
// /admin/textbooks).
export const dynamic = 'force-dynamic';

export default async function GrammarPage() {
  const topics = await getGrammarTopics();

  return (
    <div>
      <PageHeader title="Грамматика" subtitle="Темы от простого к сложному" />
      <GrammarList topics={topics} />
    </div>
  );
}
