import type { Metadata } from 'next';

import { mockLesson } from '@/features/lesson/mock-data';
import { LessonPlayer } from '@/features/lesson/components/lesson-player';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Ежедневный урок' };

export default function LessonPage() {
  return (
    <div>
      <PageHeader title={mockLesson.title} subtitle={mockLesson.moduleTitle} />
      <LessonPlayer />
    </div>
  );
}
