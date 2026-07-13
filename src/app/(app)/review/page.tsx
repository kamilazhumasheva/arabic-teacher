import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { ReviewSession } from '@/features/srs/components/review-session';
import { getReviewQueue } from '@/server/services/srs.service';
import { createClient } from '@/shared/lib/supabase/server';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Повторение' };

export default async function ReviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const queue = await getReviewQueue(user.id);

  return (
    <div>
      <PageHeader title="Повторение" subtitle="Интервальное повторение слов" />
      <ReviewSession initialQueue={queue} />
    </div>
  );
}
