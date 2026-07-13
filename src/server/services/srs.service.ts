import * as srsRepository from '@/server/repositories/srs.repository';
import * as vocabularyRepository from '@/server/repositories/vocabulary.repository';
import { recordDailyActivity } from '@/server/services/streak.service';

export const SRS_RATINGS = ['again', 'hard', 'good', 'easy'] as const;
export type SrsRating = (typeof SRS_RATINGS)[number];

export interface SrsState {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
}

export interface ReviewQueueItem {
  wordId: string;
  arabic: string;
  transliteration: string;
  translationRu: string;
}

const DEFAULT_STATE: SrsState = { easeFactor: 2.5, intervalDays: 0, repetitions: 0 };
const MIN_EASE_FACTOR = 1.3;
const NEW_WORDS_PER_SESSION = 10;

// Насколько "качественно" вспомнилось слово в шкале SM-2 (0–5) для каждой
// из четырёх кнопок оценки в интерфейсе.
const QUALITY_BY_RATING: Record<SrsRating, number> = {
  again: 0,
  hard: 3,
  good: 4,
  easy: 5,
};

/**
 * SM-2: https://en.wikipedia.org/wiki/SuperMemo#Description_of_SM-2_algorithm
 * Чистая функция — не трогает БД, чтобы алгоритм можно было проверить
 * юнит-тестами независимо от Prisma/Supabase.
 */
export function calculateNextSrsState(current: SrsState, rating: SrsRating): SrsState {
  const quality = QUALITY_BY_RATING[rating];

  const easeFactor = Math.max(
    MIN_EASE_FACTOR,
    current.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)),
  );

  // Провал (quality < 3) сбрасывает серию повторений — слово начинает
  // цикл заново, но сохраняет накопленный easeFactor.
  if (quality < 3) {
    return { easeFactor, intervalDays: 1, repetitions: 0 };
  }

  const repetitions = current.repetitions + 1;
  const intervalDays =
    repetitions === 1
      ? 1
      : repetitions === 2
        ? 6
        : Math.round(current.intervalDays * easeFactor);

  return { easeFactor, intervalDays, repetitions };
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Очередь на повторение: слова с наступившей датой показа + немного новых
 * слов (без записи SrsReview), чтобы сессия повторения знакомила и с
 * новым материалом, а не только гоняла уже известные карточки.
 */
export async function getReviewQueue(userId: string): Promise<ReviewQueueItem[]> {
  const [dueReviews, allWords, userReviews] = await Promise.all([
    srsRepository.listDueReviews(userId, new Date()),
    vocabularyRepository.listWords(),
    srsRepository.listReviewsByUser(userId),
  ]);

  const seenWordIds = new Set(userReviews.map((review) => review.wordId));
  const newWords = allWords
    .filter((word) => !seenWordIds.has(word.id))
    .slice(0, NEW_WORDS_PER_SESSION);

  const dueItems = dueReviews.map((review) => ({
    wordId: review.wordId,
    arabic: review.word.arabic,
    transliteration: review.word.transliteration,
    translationRu: review.word.translationRu,
  }));
  const newItems = newWords.map((word) => ({
    wordId: word.id,
    arabic: word.arabic,
    transliteration: word.transliteration,
    translationRu: word.translationRu,
  }));

  return [...dueItems, ...newItems];
}

export async function submitReview(
  userId: string,
  wordId: string,
  rating: SrsRating,
): Promise<void> {
  const existing = await srsRepository.getReview(userId, wordId);
  const currentState: SrsState = existing
    ? {
        easeFactor: existing.easeFactor,
        intervalDays: existing.intervalDays,
        repetitions: existing.repetitions,
      }
    : DEFAULT_STATE;

  const nextState = calculateNextSrsState(currentState, rating);
  const nextReviewDate = addDays(new Date(), nextState.intervalDays);

  await srsRepository.upsertReview(userId, wordId, { ...nextState, nextReviewDate });
  await recordDailyActivity(userId);
}
