import type { Metadata } from 'next';

import { ProgressOverview } from '@/features/progress/components/progress-overview';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Прогресс' };

export default function ProgressPage() {
  return (
    <div>
      <PageHeader title="Прогресс" subtitle="Ваша статистика обучения" />
      <ProgressOverview />
    </div>
  );
}
