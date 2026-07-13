import type { CourseLevel } from '@prisma/client';

import * as srsRepository from '@/server/repositories/srs.repository';
import * as vocabularyRepository from '@/server/repositories/vocabulary.repository';

export interface VocabularyWordView {
  id: string;
  arabic: string;
  transliteration: string;
  translationRu: string;
  level: CourseLevel;
  learned: boolean;
}

// Слово считается изученным после двух успешных повторений подряд —
// совпадает с моментом, когда SM-2 переводит его в долгий интервал (6+ дней).
const LEARNED_REPETITIONS_THRESHOLD = 2;

export interface VocabularyStats {
  learned: number;
  total: number;
}

export async function getVocabularyStats(userId: string): Promise<VocabularyStats> {
  const words = await getVocabularyForUser(userId);
  return {
    total: words.length,
    learned: words.filter((word) => word.learned).length,
  };
}

export async function getVocabularyForUser(
  userId: string,
): Promise<VocabularyWordView[]> {
  const [words, reviews] = await Promise.all([
    vocabularyRepository.listWords(),
    srsRepository.listReviewsByUser(userId),
  ]);

  const repetitionsByWordId = new Map(
    reviews.map((review) => [review.wordId, review.repetitions]),
  );

  return words.map((word) => ({
    id: word.id,
    arabic: word.arabic,
    transliteration: word.transliteration,
    translationRu: word.translationRu,
    level: word.level,
    learned: (repetitionsByWordId.get(word.id) ?? 0) >= LEARNED_REPETITIONS_THRESHOLD,
  }));
}
