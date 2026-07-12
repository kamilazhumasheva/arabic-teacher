import type { Metadata } from 'next';

import { GrammarList } from '@/features/grammar/components/grammar-list';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Грамматика' };

export default function GrammarPage() {
  return (
    <div>
      <PageHeader title="Грамматика" subtitle="Темы от простого к сложному" />
      <GrammarList />
    </div>
  );
}
