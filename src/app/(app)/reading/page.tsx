import type { Metadata } from 'next';

import { ReadingList } from '@/features/reading/components/reading-list';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Чтение' };

export default function ReadingPage() {
  return (
    <div>
      <PageHeader title="Чтение" subtitle="Короткие тексты для практики" />
      <ReadingList />
    </div>
  );
}
