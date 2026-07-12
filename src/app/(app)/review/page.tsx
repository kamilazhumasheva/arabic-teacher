import type { Metadata } from 'next';

import { ReviewSession } from '@/features/srs/components/review-session';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Повторение' };

export default function ReviewPage() {
  return (
    <div>
      <PageHeader title="Повторение" subtitle="Интервальное повторение слов" />
      <ReviewSession />
    </div>
  );
}
