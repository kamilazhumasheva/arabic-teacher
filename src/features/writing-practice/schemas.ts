import { z } from 'zod';

/**
 * Форма JSON, который хранится в WritingExercise.strokeSequence. Точки —
 * в нормализованных координатах 0..1 (доля ширины/высоты холста), а не в
 * пикселях, чтобы эталон не зависел от размера canvas на конкретном
 * устройстве. Штрих — непрерывная линия без отрыва «пера», буква может
 * состоять из нескольких штрихов по порядку написания.
 */
const pointSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});

const strokeSchema = z.array(pointSchema).min(2);

export const strokeSequenceSchema = z.array(strokeSchema).min(1);

export type Point = z.infer<typeof pointSchema>;
export type Stroke = z.infer<typeof strokeSchema>;
export type StrokeSequence = z.infer<typeof strokeSequenceSchema>;
