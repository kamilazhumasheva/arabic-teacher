import type { Point } from './schemas';

// Число точек, к которому приводится любой штрих перед сравнением —
// делает оценку независимой от скорости рисования и плотности точек,
// которые генерирует pointermove.
const RESAMPLE_POINTS = 24;

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function pathLength(points: Point[]): number {
  let length = 0;
  for (let i = 1; i < points.length; i += 1) {
    length += distance(points[i - 1]!, points[i]!);
  }
  return length;
}

/**
 * Переводит и масштабирует штрих в единичный квадрат — сравнение не
 * должно зависеть от того, где на холсте и насколько крупно нарисована
 * линия, только от её формы.
 */
function normalize(points: Point[]): Point[] {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const scale = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY) || 1;

  return points.map((p) => ({ x: (p.x - minX) / scale, y: (p.y - minY) / scale }));
}

/**
 * Приводит штрих к N точкам, равномерно расположенным по длине пути
 * (алгоритм ресэмплинга из $1 Unistroke Recognizer).
 */
function resample(points: Point[], n: number): Point[] {
  if (points.length === 0) return [];
  if (points.length === 1) return Array.from({ length: n }, () => points[0]!);

  const total = pathLength(points);
  if (total === 0) return Array.from({ length: n }, () => points[0]!);

  const interval = total / (n - 1);
  const resampled: Point[] = [points[0]!];
  const source = points.slice();
  let accumulated = 0;

  for (let i = 1; i < source.length; i += 1) {
    const prev = source[i - 1]!;
    const curr = source[i]!;
    const segment = distance(prev, curr);

    if (accumulated + segment >= interval) {
      const t = (interval - accumulated) / segment;
      const inserted: Point = {
        x: prev.x + t * (curr.x - prev.x),
        y: prev.y + t * (curr.y - prev.y),
      };
      resampled.push(inserted);
      source.splice(i, 0, inserted);
      accumulated = 0;
    } else {
      accumulated += segment;
    }
  }

  while (resampled.length < n) {
    resampled.push(source[source.length - 1]!);
  }
  return resampled.slice(0, n);
}

/**
 * Схожесть двух штрихов, 0..100. Штрихи нормализуются (позиция/масштаб не
 * важны) и приводятся к одинаковому числу точек, затем сравнивается
 * среднее расстояние между соответствующими точками. Это приближённая
 * оценка формы, а не точное распознавание почерка.
 */
export function compareStroke(userStroke: Point[], referenceStroke: Point[]): number {
  if (userStroke.length < 2 || referenceStroke.length < 2) return 0;

  const a = resample(normalize(userStroke), RESAMPLE_POINTS);
  const b = resample(normalize(referenceStroke), RESAMPLE_POINTS);

  let totalDistance = 0;
  for (let i = 0; i < RESAMPLE_POINTS; i += 1) {
    totalDistance += distance(a[i]!, b[i]!);
  }
  const avgDistance = totalDistance / RESAMPLE_POINTS;

  // avgDistance измеряется в долях стороны нормализованного квадрата
  // (макс. ~1.4 по диагонали) — 150 подобрано так, чтобы заметно разные
  // формы давали оценку около 0, а близкие копии — около 100.
  return Math.round(Math.max(0, 100 - avgDistance * 150));
}

/**
 * Схожесть буквы целиком: штрихи сравниваются по порядку один к одному.
 * Несовпадающее число штрихов — явный признак, что буква написана
 * неправильно (пропущена или лишняя линия), поэтому сразу 0, без попытки
 * сопоставить штрихи друг другу как-то ещё.
 */
export function compareStrokeSequence(
  userStrokes: Point[][],
  referenceStrokes: Point[][],
): number {
  if (userStrokes.length === 0 || userStrokes.length !== referenceStrokes.length)
    return 0;

  const scores = userStrokes.map((stroke, i) =>
    compareStroke(stroke, referenceStrokes[i]!),
  );
  return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
}
