import { describe, expect, it } from 'vitest';

import { readingSentencesSchema } from '@/features/reading/schemas';

describe('readingSentencesSchema', () => {
  it('принимает список предложений', () => {
    const result = readingSentencesSchema.safeParse([
      { arabic: 'مرحبا', translationRu: 'привет' },
    ]);
    expect(result.success).toBe(true);
  });

  it('отклоняет пустой список — текст без предложений бессмыслен', () => {
    expect(readingSentencesSchema.safeParse([]).success).toBe(false);
  });

  it('отклоняет предложение без перевода', () => {
    const result = readingSentencesSchema.safeParse([{ arabic: 'مرحبا' }]);
    expect(result.success).toBe(false);
  });

  it('отклоняет null', () => {
    expect(readingSentencesSchema.safeParse(null).success).toBe(false);
  });
});
