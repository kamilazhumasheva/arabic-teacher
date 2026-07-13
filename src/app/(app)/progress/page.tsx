import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { ProgressOverview } from '@/features/progress/components/progress-overview';
import { getVocabularyStats } from '@/server/services/vocabulary.service';
import { getStreakForUser } from '@/server/services/streak.service';
import { createClient } from '@/shared/lib/supabase/server';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Прогресс' };

export default async function ProgressPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const [streak, vocabularyStats] = await Promise.all([
    getStreakForUser(user.id),
    getVocabularyStats(user.id),
  ]);

  return (
    <div>
      <PageHeader title="Прогресс" subtitle="Ваша статистика обучения" />
      <ProgressOverview
        currentStreak={streak.currentStreak}
        longestStreak={streak.longestStreak}
        wordsLearned={vocabularyStats.learned}
        wordsTotal={vocabularyStats.total}
      />
    </div>
  );
}
