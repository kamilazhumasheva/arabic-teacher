import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { LessonPlayer } from '@/features/lesson/components/lesson-player';
import { getTodaysLesson } from '@/server/services/lesson.service';
import { createClient } from '@/shared/lib/supabase/server';
import { Card } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Ежедневный урок' };

export default async function LessonPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const lesson = await getTodaysLesson(user.id);

  if (!lesson) {
    return (
      <div>
        <PageHeader title="Ежедневный урок" />
        <Card className="py-8 text-center text-sm text-slate-400">
          Все доступные уроки пройдены — новые появятся по мере пополнения курса.
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={lesson.title} subtitle={lesson.moduleTitle} />
      <LessonPlayer lesson={lesson} />
    </div>
  );
}
