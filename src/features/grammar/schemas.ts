import { z } from 'zod';

/**
 * Форма JSON, который хранится в GrammarTopic.examples (колонка Json? —
 * без гарантии типа на уровне БД). `null` — легитимное состояние «примеров
 * нет» (поле необязательное в схеме), а не повреждённые данные — отличаем
 * его от реально невалидной формы, чтобы не логировать ложные ошибки.
 */
export const grammarExamplesSchema = z
  .array(
    z.object({
      arabic: z.string().min(1),
      transliteration: z.string().min(1),
      translationRu: z.string().min(1),
    }),
  )
  .nullable();

export type GrammarExample = NonNullable<z.infer<typeof grammarExamplesSchema>>[number];
