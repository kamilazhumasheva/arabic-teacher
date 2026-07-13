import type { CourseLevel } from '@prisma/client';

import * as readingRepository from '@/server/repositories/reading.repository';
import { readingSentencesSchema, type ReadingSentence } from '@/features/reading/schemas';

export interface ReadingPassageView {
  id: string;
  title: string;
  level: CourseLevel;
  estimatedMinutes: number;
  sentences: ReadingSentence[];
}

export async function getReadingPassages(): Promise<ReadingPassageView[]> {
  const passages = await readingRepository.listPassages();

  const views: ReadingPassageView[] = [];
  for (const passage of passages) {
    const parsed = readingSentencesSchema.safeParse(passage.sentences);
    if (!parsed.success) {
      // Текст без валидных предложений нечего показывать — пропускаем,
      // а не рендерим пустую карточку.
      console.error(
        `ReadingPassage ${passage.id}: sentences failed validation`,
        parsed.error,
      );
      continue;
    }

    views.push({
      id: passage.id,
      title: passage.title,
      level: passage.level,
      estimatedMinutes: passage.estimatedMinutes,
      sentences: parsed.data,
    });
  }

  return views;
}
