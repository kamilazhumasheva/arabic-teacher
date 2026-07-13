import { z } from 'zod';

/**
 * Форма JSON, который хранится в Lesson.exercises (колонка Json? — без
 * гарантии типа на уровне БД). Два типа заданий: выбор варианта (с
 * необязательным арабским словом) и аудирование (с транслитерацией,
 * так как предполагает произношение). `null` — легитимное «у урока нет
 * интерактивного плеера» (например, WRITING), а не повреждённые данные.
 */
const choiceExerciseSchema = z.object({
  id: z.string().min(1),
  type: z.literal('choice'),
  prompt: z.string().min(1),
  arabic: z.string().min(1).optional(),
  options: z.array(z.string().min(1)).min(2),
  correctIndex: z.number().int().min(0),
});

const listenExerciseSchema = z.object({
  id: z.string().min(1),
  type: z.literal('listen'),
  prompt: z.string().min(1),
  arabic: z.string().min(1),
  transliteration: z.string().min(1),
  options: z.array(z.string().min(1)).min(2),
  correctIndex: z.number().int().min(0),
});

export const lessonExercisesSchema = z
  .array(z.discriminatedUnion('type', [choiceExerciseSchema, listenExerciseSchema]))
  .min(1);

export type LessonExercise = z.infer<typeof lessonExercisesSchema>[number];
