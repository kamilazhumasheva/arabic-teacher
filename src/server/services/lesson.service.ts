import * as lessonRepository from '@/server/repositories/lesson.repository';
import { recordDailyActivity } from '@/server/services/streak.service';
import { lessonExercisesSchema, type LessonExercise } from '@/features/lesson/schemas';

export interface TodaysLessonView {
  id: string;
  title: string;
  moduleTitle: string;
  exercises: LessonExercise[];
}

/**
 * «Урок дня» — первый урок в порядке курса/модуля/урока, который этот
 * пользователь ещё не прошёл и у которого есть валидные интерактивные
 * задания. Уроки без exercises (например, WRITING — там пока нет своего
 * плеера) и уроки с повреждённым JSON пропускаются, а не показываются
 * сломанными.
 */
export async function getTodaysLesson(userId: string): Promise<TodaysLessonView | null> {
  const lessons = await lessonRepository.listLessonsForSelection(userId);

  for (const lesson of lessons) {
    const completed = lesson.progress.some((p) => p.completedAt !== null);
    if (completed) continue;
    if (lesson.exercises === null) continue;

    const parsed = lessonExercisesSchema.safeParse(lesson.exercises);
    if (!parsed.success) {
      console.error(`Lesson ${lesson.id}: exercises failed validation`, parsed.error);
      continue;
    }

    return {
      id: lesson.id,
      title: lesson.title,
      moduleTitle: `${lesson.module.course.title} · ${lesson.module.title}`,
      exercises: parsed.data,
    };
  }

  return null;
}

export async function completeTodaysLesson(
  userId: string,
  lessonId: string,
): Promise<void> {
  await lessonRepository.markLessonComplete(userId, lessonId);
  await recordDailyActivity(userId);
}
