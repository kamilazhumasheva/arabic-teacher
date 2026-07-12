'use client';

import { Check, Volume2, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { type LessonExercise, mockLessonExercises } from '../mock-data';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

type Status = 'idle' | 'correct' | 'incorrect';

function ExerciseCard({
  exercise,
  onAnswered,
}: {
  exercise: LessonExercise;
  onAnswered: (correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  function handleSelect(index: number) {
    if (status !== 'idle') return;
    const correct = index === exercise.correctIndex;
    setSelected(index);
    setStatus(correct ? 'correct' : 'incorrect');
  }

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-slate-500">{exercise.prompt}</p>
        {exercise.type === 'choice' && exercise.arabic ? (
          <p dir="rtl" lang="ar" className="font-arabic mt-2 text-4xl text-slate-900">
            {exercise.arabic}
          </p>
        ) : null}
        {exercise.type === 'listen' ? (
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <button
              type="button"
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-600 text-white"
              aria-label="Прослушать произношение (демо)"
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <div dir="rtl" lang="ar">
              <p className="font-arabic text-2xl text-slate-900">{exercise.arabic}</p>
              <p dir="ltr" className="text-xs text-slate-400">
                {exercise.transliteration}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        {exercise.options.map((option, index) => {
          const isSelected = selected === index;
          const isCorrectOption = index === exercise.correctIndex;
          const showResult = status !== 'idle';

          return (
            <button
              key={option}
              type="button"
              onClick={() => handleSelect(index)}
              disabled={showResult}
              className={cn(
                'flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors',
                !showResult && 'border-slate-200 hover:border-brand-300 active:bg-slate-50',
                showResult && isCorrectOption && 'border-brand-400 bg-brand-50 text-brand-800',
                showResult && isSelected && !isCorrectOption && 'border-red-300 bg-red-50 text-red-700',
                showResult && !isSelected && !isCorrectOption && 'border-slate-200 text-slate-400',
              )}
            >
              {option}
              {showResult && isCorrectOption ? <Check className="h-4 w-4" /> : null}
              {showResult && isSelected && !isCorrectOption ? <X className="h-4 w-4" /> : null}
            </button>
          );
        })}
      </div>

      {status !== 'idle' ? (
        <Button onClick={() => onAnswered(status === 'correct')}>Далее</Button>
      ) : null}
    </Card>
  );
}

export function LessonPlayer() {
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = mockLessonExercises.length;
  const progress = Math.round((index / total) * 100);

  function handleAnswered(correct: boolean) {
    if (correct) setCorrectCount((c) => c + 1);
    if (index + 1 >= total) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  }

  if (finished) {
    return (
      <Card className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50">
          <Check className="h-7 w-7 text-brand-600" />
        </div>
        <p className="text-lg font-semibold text-slate-900">Урок пройден!</p>
        <p className="text-sm text-slate-500">
          Правильно: {correctCount} из {total}
        </p>
        <Link href="/dashboard" className="w-full">
          <Button className="mt-2 w-full">На главную</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-brand-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-slate-400">
        Задание {index + 1} из {total}
      </p>
      <ExerciseCard
        key={mockLessonExercises[index]!.id}
        exercise={mockLessonExercises[index]!}
        onAnswered={handleAnswered}
      />
    </div>
  );
}
