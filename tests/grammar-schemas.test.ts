import { describe, expect, it } from 'vitest';

import { grammarExamplesSchema } from '@/features/grammar/schemas';

describe('grammarExamplesSchema', () => {
  it('принимает корректный список примеров', () => {
    const result = grammarExamplesSchema.safeParse([
      { arabic: 'كتاب', transliteration: 'kitāb', translationRu: 'книга' },
    ]);
    expect(result.success).toBe(true);
  });

  it('принимает пустой список', () => {
    expect(grammarExamplesSchema.safeParse([]).success).toBe(true);
  });

  it('принимает null — легитимное «примеров нет», а не повреждённые данные', () => {
    expect(grammarExamplesSchema.safeParse(null).success).toBe(true);
  });

  it('отклоняет пример без перевода', () => {
    const result = grammarExamplesSchema.safeParse([
      { arabic: 'كتاب', transliteration: 'kitāb' },
    ]);
    expect(result.success).toBe(false);
  });

  it('отклоняет повреждённые данные (не массив и не null)', () => {
    expect(grammarExamplesSchema.safeParse({ arabic: 'كتاب' }).success).toBe(false);
  });
});
