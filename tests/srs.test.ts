import { describe, expect, it } from 'vitest';

import { calculateNextSrsState, type SrsState } from '@/server/services/srs.service';

const freshState: SrsState = { easeFactor: 2.5, intervalDays: 0, repetitions: 0 };

describe('calculateNextSrsState', () => {
  it('первое успешное повторение даёт интервал 1 день', () => {
    const next = calculateNextSrsState(freshState, 'good');
    expect(next.repetitions).toBe(1);
    expect(next.intervalDays).toBe(1);
  });

  it('второе успешное повторение подряд даёт интервал 6 дней', () => {
    const afterFirst = calculateNextSrsState(freshState, 'good');
    const afterSecond = calculateNextSrsState(afterFirst, 'good');
    expect(afterSecond.repetitions).toBe(2);
    expect(afterSecond.intervalDays).toBe(6);
  });

  it('третье и последующие повторения растут пропорционально easeFactor', () => {
    const afterFirst = calculateNextSrsState(freshState, 'good');
    const afterSecond = calculateNextSrsState(afterFirst, 'good');
    const afterThird = calculateNextSrsState(afterSecond, 'good');
    expect(afterThird.repetitions).toBe(3);
    expect(afterThird.intervalDays).toBe(
      Math.round(afterSecond.intervalDays * afterThird.easeFactor),
    );
  });

  it('оценка "Забыл" сбрасывает счётчик повторений и интервал до 1 дня', () => {
    const afterSecond = calculateNextSrsState(
      calculateNextSrsState(freshState, 'good'),
      'good',
    );
    const afterFail = calculateNextSrsState(afterSecond, 'again');
    expect(afterFail.repetitions).toBe(0);
    expect(afterFail.intervalDays).toBe(1);
  });

  it('easeFactor не опускается ниже 1.3', () => {
    let state = freshState;
    for (let i = 0; i < 20; i += 1) {
      state = calculateNextSrsState(state, 'again');
    }
    expect(state.easeFactor).toBeGreaterThanOrEqual(1.3);
  });

  it('оценка "Легко" увеличивает easeFactor сильнее, чем "Помню"', () => {
    const afterGood = calculateNextSrsState(freshState, 'good');
    const afterEasy = calculateNextSrsState(freshState, 'easy');
    expect(afterEasy.easeFactor).toBeGreaterThan(afterGood.easeFactor);
  });
});
