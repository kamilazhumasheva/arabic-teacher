import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { VocabularyList } from '@/features/vocabulary/components/vocabulary-list';
import { getVocabularyForUser } from '@/server/services/vocabulary.service';
import { createClient } from '@/shared/lib/supabase/server';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Словарь' };

export default async function VocabularyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const words = await getVocabularyForUser(user.id);

  return (
    <div>
      <PageHeader title="Словарь" subtitle="Слова, которые вы изучаете" />
      <VocabularyList words={words} />
    </div>
  );
}
