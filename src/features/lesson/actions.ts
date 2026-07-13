'use server';

import { revalidatePath } from 'next/cache';

import { completeTodaysLesson } from '@/server/services/lesson.service';
import { createClient } from '@/shared/lib/supabase/server';

export async function completeLessonAction(lessonId: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('unauthorized');
  }

  await completeTodaysLesson(user.id, lessonId);
  revalidatePath('/dashboard');
  revalidatePath('/lesson');
  revalidatePath('/progress');
}
