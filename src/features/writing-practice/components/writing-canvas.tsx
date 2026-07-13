'use client';

import { Check, Eraser, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { compareStrokeSequence } from '../similarity';
import type { Point } from '../schemas';
import type { WritingExerciseView } from '@/server/services/writing.service';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const CANVAS_SIZE = 280;

function scoreLabel(score: number): { text: string; className: string } {
  if (score >= 80) return { text: 'Отлично!', className: 'text-brand-700' };
  if (score >= 50)
    return { text: 'Неплохо, но можно точнее', className: 'text-amber-700' };
  return { text: 'Попробуйте ещё раз', className: 'text-red-700' };
}

export function WritingCanvas({ exercises }: { exercises: WritingExerciseView[] }) {
  const [index, setIndex] = useState(0);
  const exercise = exercises[index];

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<Point[]>([]);

  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [score, setScore] = useState<number | null>(null);

  function redraw() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';

    for (const stroke of strokes) {
      drawPath(ctx, stroke);
    }
    drawPath(ctx, currentStrokeRef.current);
  }

  function drawPath(ctx: CanvasRenderingContext2D, points: Point[]) {
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0]!.x * CANVAS_SIZE, points[0]!.y * CANVAS_SIZE);
    for (const point of points.slice(1)) {
      ctx.lineTo(point.x * CANVAS_SIZE, point.y * CANVAS_SIZE);
    }
    ctx.stroke();
  }

  useEffect(() => {
    redraw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes]);

  function toPoint(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (score !== null) return;
    drawingRef.current = true;
    currentStrokeRef.current = [toPoint(e)];
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    currentStrokeRef.current.push(toPoint(e));
    redraw();
  }

  function handlePointerUp() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentStrokeRef.current.length >= 2) {
      setStrokes((prev) => [...prev, currentStrokeRef.current]);
    }
    currentStrokeRef.current = [];
  }

  function handleClear() {
    setStrokes([]);
    currentStrokeRef.current = [];
    setScore(null);
  }

  function handleCheck() {
    if (!exercise) return;
    setScore(compareStrokeSequence(strokes, exercise.strokeSequence));
  }

  function handleNext() {
    setIndex((i) => (i + 1) % exercises.length);
    setStrokes([]);
    currentStrokeRef.current = [];
    setScore(null);
  }

  if (!exercise) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400">
          Буква {index + 1} из {exercises.length}
        </p>
        {score !== null ? (
          <Badge variant={score >= 80 ? 'default' : score >= 50 ? 'warning' : 'neutral'}>
            {score}%
          </Badge>
        ) : null}
      </div>

      <Card className="flex flex-col items-center gap-3">
        <div
          className="relative touch-none overflow-hidden rounded-2xl border border-slate-200 bg-white select-none"
          style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
        >
          <p
            dir="rtl"
            lang="ar"
            aria-hidden
            className="font-arabic pointer-events-none absolute inset-0 flex items-center justify-center text-[180px] leading-none text-slate-100"
          >
            {exercise.letter}
          </p>
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="absolute inset-0"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          />
        </div>

        <p dir="rtl" lang="ar" className="font-arabic text-3xl text-slate-900">
          {exercise.letter}
        </p>

        {score !== null ? (
          <p className={cn('text-sm font-medium', scoreLabel(score).className)}>
            {scoreLabel(score).text}
          </p>
        ) : (
          <p className="text-xs text-slate-400">Обведите букву пальцем или мышью</p>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-2">
        {score === null ? (
          <>
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700"
            >
              <Eraser className="h-4 w-4" />
              Очистить
            </button>
            <Button onClick={handleCheck} disabled={strokes.length === 0}>
              <Check className="h-4 w-4" />
              Проверить
            </Button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              Ещё раз
            </button>
            <Button onClick={handleNext}>Следующая буква</Button>
          </>
        )}
      </div>
    </div>
  );
}
