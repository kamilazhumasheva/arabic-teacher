import { describe, expect, it } from 'vitest';

import { lessonExercisesSchema } from '@/features/lesson/schemas';

describe('lessonExercisesSchema', () => {
  it('принимает задание с выбором варианта', () => {
    const result = lessonExercisesSchema.safeParse([
      {
        id: 'ex-1',
        type: 'choice',
        prompt: 'Как переводится?',
        arabic: 'مرحبا',
        options: ['Привет', 'Пока'],
        correctIndex: 0,
      },
    ]);
    expect(result.success).toBe(true);
  });

  it('принимает задание на аудирование с транслитерацией', () => {
    const result = lessonExercisesSchema.safeParse([
      {
        id: 'ex-1',
        type: 'listen',
        prompt: 'Прослушайте',
        arabic: 'اسمي كاميلا',
        transliteration: 'ismī Kāmīlā',
        options: ['Меня зовут Камила', 'Пока'],
        correctIndex: 0,
      },
    ]);
    expect(result.success).toBe(true);
  });

  it('отклоняет задание на аудирование без транслитерации', () => {
    const result = lessonExercisesSchema.safeParse([
      {
        id: 'ex-1',
        type: 'listen',
        prompt: 'Прослушайте',
        arabic: 'اسمي كاميلا',
        options: ['Меня зовут Камила', 'Пока'],
        correctIndex: 0,
      },
    ]);
    expect(result.success).toBe(false);
  });

  it('отклоняет задание с одним вариантом ответа', () => {
    const result = lessonExercisesSchema.safeParse([
      {
        id: 'ex-1',
        type: 'choice',
        prompt: 'Как переводится?',
        options: ['Привет'],
        correctIndex: 0,
      },
    ]);
    expect(result.success).toBe(false);
  });

  it('отклоняет пустой список — урок без заданий не может быть плеером', () => {
    expect(lessonExercisesSchema.safeParse([]).success).toBe(false);
  });

  it('отклоняет null', () => {
    expect(lessonExercisesSchema.safeParse(null).success).toBe(false);
  });
});
