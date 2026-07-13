'use server';

import { submitReview, SRS_RATINGS, type SrsRating } from '@/server/services/srs.service';
import { createClient } from '@/shared/lib/supabase/server';

export async function submitReviewAction(
  wordId: string,
  rating: SrsRating,
): Promise<void> {
  if (!SRS_RATINGS.includes(rating)) {
    throw new Error('invalid_rating');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('unauthorized');
  }

  await submitReview(user.id, wordId, rating);
}
