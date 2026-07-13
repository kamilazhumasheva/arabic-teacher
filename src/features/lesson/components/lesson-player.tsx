'use client';

import { Check, Volume2, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { completeLessonAction } from '../actions';
import type { LessonExercise } from '../schemas';
import type { TodaysLessonView } from '@/server/services/lesson.service';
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
              className="bg-brand-600 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-white"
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
                !showResult &&
                  'hover:border-brand-300 border-slate-200 active:bg-slate-50',
                showResult &&
                  isCorrectOption &&
                  'border-brand-400 bg-brand-50 text-brand-800',
                showResult &&
                  isSelected &&
                  !isCorrectOption &&
                  'border-red-300 bg-red-50 text-red-700',
                showResult &&
                  !isSelected &&
                  !isCorrectOption &&
                  'border-slate-200 text-slate-400',
              )}
            >
              {option}
              {showResult && isCorrectOption ? <Check className="h-4 w-4" /> : null}
              {showResult && isSelected && !isCorrectOption ? (
                <X className="h-4 w-4" />
              ) : null}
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

export function LessonPlayer({ lesson }: { lesson: TodaysLessonView }) {
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  const exercises = lesson.exercises;
  const total = exercises.length;
  const progress = Math.round((index / total) * 100);

  async function handleAnswered(correct: boolean) {
    if (correct) setCorrectCount((c) => c + 1);

    if (index + 1 >= total) {
      setFinished(true);
      try {
        await completeLessonAction(lesson.id);
      } catch (error) {
        console.error('Failed to mark lesson complete:', error);
        setCompleteError(
          'Прохождение урока не сохранилось. Попробуйте вернуться и пройти ещё раз.',
        );
      }
    } else {
      setIndex((i) => i + 1);
    }
  }

  if (finished) {
    return (
      <Card className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="bg-brand-50 flex h-14 w-14 items-center justify-center rounded-full">
          <Check className="text-brand-600 h-7 w-7" />
        </div>
        <p className="text-lg font-semibold text-slate-900">Урок пройден!</p>
        <p className="text-sm text-slate-500">
          Правильно: {correctCount} из {total}
        </p>
        {completeError ? <p className="text-xs text-red-600">{completeError}</p> : null}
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
          className="bg-brand-500 h-full rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-slate-400">
        Задание {index + 1} из {total}
      </p>
      <ExerciseCard
        key={exercises[index]!.id}
        exercise={exercises[index]!}
        onAnswered={handleAnswered}
      />
    </div>
  );
}
