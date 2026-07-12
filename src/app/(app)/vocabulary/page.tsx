import type { Metadata } from 'next';

import { VocabularyList } from '@/features/vocabulary/components/vocabulary-list';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Словарь' };

export default function VocabularyPage() {
  return (
    <div>
      <PageHeader title="Словарь" subtitle="Слова, которые вы изучаете" />
      <VocabularyList />
    </div>
  );
}
