import { z } from 'zod';

/**
 * Форма JSON, который хранится в Surah.verses (колонка Json? — без
 * гарантии типа на уровне БД). Как GrammarTopic.examples, `null` — это
 * легитимное «текст аятов ещё не добавлен для этой суры», а не
 * повреждённые данные: карточка суры остаётся полезной по одним только
 * метаданным (номер, название, число аятов).
 */
export const quranVersesSchema = z
  .array(
    z.object({
      number: z.number().int().min(1),
      arabic: z.string().min(1),
      transliteration: z.string().min(1),
      // Смысловой пересказ для учебных целей, а не официальный перевод.
      meaning: z.string().min(1),
    }),
  )
  .nullable();

export type QuranVerse = NonNullable<z.infer<typeof quranVersesSchema>>[number];
