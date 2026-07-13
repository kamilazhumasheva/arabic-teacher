import { describe, expect, it } from 'vitest';

import {
  compareStroke,
  compareStrokeSequence,
} from '@/features/writing-practice/similarity';
import type { Point } from '@/features/writing-practice/schemas';

const verticalLine: Point[] = [
  { x: 0.5, y: 0.1 },
  { x: 0.5, y: 0.3 },
  { x: 0.5, y: 0.5 },
  { x: 0.5, y: 0.7 },
  { x: 0.5, y: 0.9 },
];

const horizontalLine: Point[] = [
  { x: 0.1, y: 0.5 },
  { x: 0.3, y: 0.5 },
  { x: 0.5, y: 0.5 },
  { x: 0.7, y: 0.5 },
  { x: 0.9, y: 0.5 },
];

describe('compareStroke', () => {
  it('идентичный штрих даёт 100', () => {
    expect(compareStroke(verticalLine, verticalLine)).toBe(100);
  });

  it('сдвинутая и уменьшенная копия той же формы даёт высокую оценку', () => {
    const scaledAndShifted = verticalLine.map((p) => ({
      x: p.x * 0.5 + 0.2,
      y: p.y * 0.5 + 0.2,
    }));
    expect(compareStroke(verticalLine, scaledAndShifted)).toBeGreaterThan(90);
  });

  it('перпендикулярная линия даёт низкую оценку', () => {
    expect(compareStroke(verticalLine, horizontalLine)).toBeLessThan(50);
  });

  it('штрих короче двух точек даёт 0', () => {
    expect(compareStroke([{ x: 0.5, y: 0.5 }], verticalLine)).toBe(0);
  });
});

describe('compareStrokeSequence', () => {
  it('несовпадающее число штрихов даёт 0', () => {
    expect(compareStrokeSequence([verticalLine], [verticalLine, horizontalLine])).toBe(0);
  });

  it('пустая последовательность штрихов пользователя даёт 0', () => {
    expect(compareStrokeSequence([], [verticalLine])).toBe(0);
  });

  it('усредняет оценки нескольких штрихов', () => {
    const result = compareStrokeSequence(
      [verticalLine, horizontalLine],
      [verticalLine, horizontalLine],
    );
    expect(result).toBe(100);
  });
});
