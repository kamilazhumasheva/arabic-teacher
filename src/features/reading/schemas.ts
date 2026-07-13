import { z } from 'zod';

/**
 * Форма JSON, который хранится в ReadingPassage.sentences (колонка Json —
 * без гарантии типа на уровне БД). В отличие от GrammarTopic.examples,
 * здесь пустой/отсутствующий массив — это повреждённые данные, а не
 * легитимное состояние: текст для чтения без предложений бессмыслен.
 */
export const readingSentencesSchema = z
  .array(
    z.object({
      arabic: z.string().min(1),
      translationRu: z.string().min(1),
    }),
  )
  .min(1);

export type ReadingSentence = z.infer<typeof readingSentencesSchema>[number];
