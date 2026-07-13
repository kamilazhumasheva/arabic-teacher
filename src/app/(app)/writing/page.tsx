import type { Metadata } from 'next';

import { WritingCanvas } from '@/features/writing-practice/components/writing-canvas';
import { getWritingExercises } from '@/server/services/writing.service';
import { Card } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Письмо' };

// Реальные запросы к БД — не должна пререндериться на этапе сборки, где
// DATABASE_URL может быть ещё не настроен (см. тот же комментарий на
// /admin/textbooks).
export const dynamic = 'force-dynamic';

export default async function WritingPage() {
  const exercises = await getWritingExercises();

  return (
    <div>
      <PageHeader title="Письмо" subtitle="Потренируйтесь писать буквы" />
      {exercises.length === 0 ? (
        <Card className="py-8 text-center text-sm text-slate-400">
          Упражнения на письмо пока не добавлены
        </Card>
      ) : (
        <WritingCanvas exercises={exercises} />
      )}
    </div>
  );
}
