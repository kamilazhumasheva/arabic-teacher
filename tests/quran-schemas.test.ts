import { describe, expect, it } from 'vitest';

import { quranVersesSchema } from '@/features/quran/schemas';

describe('quranVersesSchema', () => {
  it('принимает список аятов', () => {
    const result = quranVersesSchema.safeParse([
      {
        number: 1,
        arabic: 'بِسْمِ اللَّهِ',
        transliteration: 'bismillāh',
        meaning: 'С именем Бога.',
      },
    ]);
    expect(result.success).toBe(true);
  });

  it('принимает null — легитимное «текст ещё не добавлен», а не повреждённые данные', () => {
    expect(quranVersesSchema.safeParse(null).success).toBe(true);
  });

  it('принимает пустой список', () => {
    expect(quranVersesSchema.safeParse([]).success).toBe(true);
  });

  it('отклоняет аят без пересказа', () => {
    const result = quranVersesSchema.safeParse([
      { number: 1, arabic: 'بِسْمِ اللَّهِ', transliteration: 'bismillāh' },
    ]);
    expect(result.success).toBe(false);
  });

  it('отклоняет повреждённые данные (не массив и не null)', () => {
    expect(quranVersesSchema.safeParse({ number: 1 }).success).toBe(false);
  });
});
