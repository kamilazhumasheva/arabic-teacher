import { describe, expect, it } from 'vitest';

import { calculateStreakUpdate } from '@/server/services/streak.service';

const day = (isoDate: string) => new Date(`${isoDate}T00:00:00`);

describe('calculateStreakUpdate', () => {
  it('первая активность начинает серию с 1', () => {
    const result = calculateStreakUpdate(null, day('2026-01-10'));
    expect(result).toMatchObject({ changed: true, currentStreak: 1, longestStreak: 1 });
  });

  it('активность на следующий день увеличивает серию', () => {
    const existing = {
      currentStreak: 3,
      longestStreak: 5,
      lastActiveDate: day('2026-01-10'),
    };
    const result = calculateStreakUpdate(existing, day('2026-01-11'));
    expect(result).toMatchObject({ changed: true, currentStreak: 4, longestStreak: 5 });
  });

  it('вторая активность в тот же день не меняет состояние', () => {
    const existing = {
      currentStreak: 3,
      longestStreak: 5,
      lastActiveDate: day('2026-01-10'),
    };
    const result = calculateStreakUpdate(existing, day('2026-01-10'));
    expect(result.changed).toBe(false);
    expect(result.currentStreak).toBe(3);
  });

  it('пропуск дня сбрасывает серию до 1 без штрафа — не ниже 1', () => {
    const existing = {
      currentStreak: 6,
      longestStreak: 6,
      lastActiveDate: day('2026-01-10'),
    };
    const result = calculateStreakUpdate(existing, day('2026-01-13'));
    expect(result).toMatchObject({ changed: true, currentStreak: 1, longestStreak: 6 });
  });

  it('новая серия, превысившая рекорд, обновляет longestStreak', () => {
    const existing = {
      currentStreak: 6,
      longestStreak: 6,
      lastActiveDate: day('2026-01-10'),
    };
    const result = calculateStreakUpdate(existing, day('2026-01-11'));
    expect(result).toMatchObject({ changed: true, currentStreak: 7, longestStreak: 7 });
  });
});
