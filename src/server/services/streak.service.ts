import * as streakRepository from '@/server/repositories/streak.repository';

export interface StreakView {
  currentStreak: number;
  longestStreak: number;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: Date | null;
}

export interface StreakUpdateResult {
  changed: boolean;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: Date;
}

export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function daysBetween(a: Date, b: Date): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / MS_PER_DAY);
}

/**
 * Мягкая фиксация активности «сегодня» — без штрафов за пропуски (PRD,
 * раздел 5.6): при пропуске серия просто начинается заново с 1, никакого
 * наказания или предупреждения. Чистая функция — не трогает БД, чтобы
 * решение "что записать" можно было проверить юнит-тестами независимо от
 * Prisma (см. tests/streak.test.ts).
 */
export function calculateStreakUpdate(
  existing: StreakState | null,
  today: Date,
): StreakUpdateResult {
  const todayStart = startOfDay(today);

  if (!existing || !existing.lastActiveDate) {
    return {
      changed: true,
      currentStreak: 1,
      longestStreak: Math.max(1, existing?.longestStreak ?? 0),
      lastActiveDate: todayStart,
    };
  }

  const diff = daysBetween(todayStart, existing.lastActiveDate);
  if (diff === 0) {
    return {
      changed: false,
      currentStreak: existing.currentStreak,
      longestStreak: existing.longestStreak,
      lastActiveDate: existing.lastActiveDate,
    };
  }

  const currentStreak = diff === 1 ? existing.currentStreak + 1 : 1;
  const longestStreak = Math.max(existing.longestStreak, currentStreak);

  return { changed: true, currentStreak, longestStreak, lastActiveDate: todayStart };
}

/**
 * Вызывается из значимых пользовательских действий: отправки оценки в
 * SRS (см. submitReview() в srs.service.ts) и завершения урока (см.
 * completeTodaysLesson() в lesson.service.ts).
 */
export async function recordDailyActivity(userId: string): Promise<void> {
  const existing = await streakRepository.getStreak(userId);
  const result = calculateStreakUpdate(existing, new Date());

  if (!result.changed) return;

  await streakRepository.upsertStreak(userId, {
    currentStreak: result.currentStreak,
    longestStreak: result.longestStreak,
    lastActiveDate: result.lastActiveDate,
  });
}

export async function getStreakForUser(userId: string): Promise<StreakView> {
  const streak = await streakRepository.getStreak(userId);
  return {
    currentStreak: streak?.currentStreak ?? 0,
    longestStreak: streak?.longestStreak ?? 0,
  };
}
