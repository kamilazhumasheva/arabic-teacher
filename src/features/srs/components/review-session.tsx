'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { mockReviewQueue } from '../mock-data';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const RATINGS = [
  { label: 'Забыл', className: 'bg-red-50 text-red-700 hover:bg-red-100' },
  { label: 'Трудно', className: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
  { label: 'Помню', className: 'bg-brand-50 text-brand-700 hover:bg-brand-100' },
  { label: 'Легко', className: 'bg-slate-100 text-slate-700 hover:bg-slate-200' },
] as const;

export function ReviewSession() {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);

  const total = mockReviewQueue.length;
  const card = mockReviewQueue[index];

  function handleRate() {
    // TODO(Фаза 1): отправить оценку в src/server/services/srs — обновление
    // easeFactor / intervalDays / nextReviewDate по алгоритму SM-2.
    if (index + 1 >= total) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
  }

  if (done || !card) {
    return (
      <Card className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50">
          <Check className="h-7 w-7 text-brand-600" />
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
          className="h-full rounded-full bg-brand-500 transition-all"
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
            {revealed ? card.translationRu : '\u00A0'}
          </p>
        </div>

        {!revealed ? (
          <span className="text-xs text-slate-400">Нажмите, чтобы увидеть перевод</span>
        ) : null}
      </button>

      {revealed ? (
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map((r) => (
            <button
              key={r.label}
              type="button"
              onClick={handleRate}
              className={cn(
                'rounded-xl py-3 text-xs font-medium transition-colors',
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
