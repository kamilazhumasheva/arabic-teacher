import { z } from 'zod';

/**
 * Форма JSON, который должен вернуть Claude при генерации урока из
 * текста учебника (см. generation-prompt.ts). Валидация здесь — защита
 * от того, чтобы неожиданный ответ модели попал в БД и сломал рендер
 * черновика урока в админ-панели.
 */
export const generatedLessonContentSchema = z.object({
  title: z.string().min(1),
  summary: z.string().optional().default(''),
  vocabulary: z
    .array(
      z.object({
        arabic: z.string().min(1),
        transliteration: z.string().min(1),
        translationRu: z.string().min(1),
      }),
    )
    .default([]),
  grammarNotes: z.string().optional().default(''),
  exercises: z
    .array(
      z.object({
        prompt: z.string().min(1),
        options: z.array(z.string().min(1)).min(2),
        correctIndex: z.number().int().min(0),
      }),
    )
    .default([]),
});

export type GeneratedLessonContent = z.infer<typeof generatedLessonContentSchema>;
