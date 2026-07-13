'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { submitReviewAction } from '../actions';
import type { ReviewQueueItem, SrsRating } from '@/server/services/srs.service';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const RATINGS: { label: string; rating: SrsRating; className: string }[] = [
  {
    label: 'Забыл',
    rating: 'again',
    className: 'bg-red-50 text-red-700 hover:bg-red-100',
  },
  {
    label: 'Трудно',
    rating: 'hard',
    className: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
  },
  {
    label: 'Помню',
    rating: 'good',
    className: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  },
  {
    label: 'Легко',
    rating: 'easy',
    className: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
  },
];

export function ReviewSession({ initialQueue }: { initialQueue: ReviewQueueItem[] }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = initialQueue.length;
  const card = initialQueue[index];
  const done = index >= total;

  async function handleRate(rating: SrsRating) {
    if (!card) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitReviewAction(card.wordId, rating);
      setIndex((i) => i + 1);
      setRevealed(false);
    } catch (err) {
      console.error('Failed to submit SRS review:', err);
      setError('Не удалось сохранить оценку. Попробуйте ещё раз.');
    } finally {
      setSubmitting(false);
    }
  }

  if (total === 0) {
    return (
      <Card className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="bg-brand-50 flex h-14 w-14 items-center justify-center rounded-full">
          <Check className="text-brand-600 h-7 w-7" />
        </div>
        <p className="text-lg font-semibold text-slate-900">Нечего повторять</p>
        <p className="text-sm text-slate-500">
          На сегодня карточек нет — загляните позже или добавьте новые слова.
        </p>
        <Link href="/dashboard" className="w-full">
          <Button className="mt-2 w-full">На главную</Button>
        </Link>
      </Card>
    );
  }

  if (done || !card) {
    return (
      <Card className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="bg-brand-50 flex h-14 w-14 items-center justify-center rounded-full">
          <Check className="text-brand-600 h-7 w-7" />
        </div>
        <p className="text-lg font-semibold text-slate-900">Повторение завершено</p>
        <p className="text-sm text-slate-500">Вы повторили {total} слов</p>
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
          style={{ width: `${(index / total) * 100}%` }}
        />
      </div>
      <p className="text-xs text-slate-400">
        Слово {index + 1} из {total}
      </p>

      <button
        type="button"
        onClick={() => setRevealed((r) => !r)}
        className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center"
      >
        <p dir="rtl" lang="ar" className="font-arabic text-5xl text-slate-900">
          {card.arabic}
        </p>
        <p className="text-sm text-slate-400">{card.transliteration}</p>

        <div
          className={cn(
            'mt-2 border-t border-dashed border-slate-200 pt-4 transition-opacity',
            revealed ? 'opacity-100' : 'opacity-0',
          )}
        >
          <p className="text-lg font-medium text-slate-800">
            {revealed ? card.translationRu : ' '}
          </p>
        </div>

        {!revealed ? (
          <span className="text-xs text-slate-400">Нажмите, чтобы увидеть перевод</span>
        ) : null}
      </button>

      {error ? <p className="text-center text-xs text-red-600">{error}</p> : null}

      {revealed ? (
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map((r) => (
            <button
              key={r.rating}
              type="button"
              disabled={submitting}
              onClick={() => handleRate(r.rating)}
              className={cn(
                'rounded-xl py-3 text-xs font-medium transition-colors disabled:opacity-50',
                r.className,
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
