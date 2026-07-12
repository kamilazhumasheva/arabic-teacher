'use client';

import { ChevronRight, Mic, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { mockVoiceHistory, mockVoicePhrases } from '../mock-data';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

type Status = 'idle' | 'recording' | 'result';

function feedbackFor(score: number) {
  if (score >= 90) return 'Отличное произношение!';
  if (score >= 75) return 'Хорошо — обратите внимание на долготу гласных.';
  return 'Попробуйте ещё раз, помедленнее.';
}

export function VoicePractice() {
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<Status>('idle');
  const [score, setScore] = useState<number | null>(null);

  const phrase = mockVoicePhrases[index % mockVoicePhrases.length]!;

  function handleRecord() {
    if (status !== 'idle') return;
    setStatus('recording');
    // TODO: реальная запись через MediaRecorder API + отправка на сервис
    // оценки произношения (см. docs/ARCHITECTURE.md, features/audio).
    window.setTimeout(() => {
      const mockScore = 70 + Math.round(Math.random() * 28);
      setScore(mockScore);
      setStatus('result');
    }, 1800);
  }

  function handleNext() {
    setIndex((i) => i + 1);
    setStatus('idle');
    setScore(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-brand-50 px-3 py-2 text-xs text-brand-700">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          Демо-режим — оценка случайная, реальный речевой движок подключается отдельно.
        </span>
      </div>

      <Card className="flex flex-col items-center gap-5 py-8 text-center">
        <div>
          <p dir="rtl" lang="ar" className="font-arabic text-4xl text-slate-900">
            {phrase.arabic}
          </p>
          <p className="mt-1 text-sm text-slate-400">{phrase.transliteration}</p>
          <p className="mt-0.5 text-sm text-slate-500">{phrase.translationRu}</p>
        </div>

        <button
          type="button"
          onClick={handleRecord}
          disabled={status === 'recording'}
          aria-label="Записать произношение"
          className={cn(
            'flex h-20 w-20 items-center justify-center rounded-full text-white transition-colors',
            status === 'recording' ? 'animate-pulse bg-red-500' : 'bg-brand-600',
          )}
        >
          <Mic className="h-8 w-8" />
        </button>
        <p className="text-xs text-slate-400">
          {status === 'idle' && 'Нажмите и произнесите фразу'}
          {status === 'recording' && 'Слушаю…'}
          {status === 'result' && 'Готово!'}
        </p>

        {status === 'result' && score !== null ? (
          <div className="w-full">
            <div className="mb-1.5 flex justify-between text-xs text-slate-500">
              <span>Совпадение</span>
              <span className="font-medium text-slate-700">{score}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-500"
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-slate-600">{feedbackFor(score)}</p>
            <button
              type="button"
              onClick={handleNext}
              className="mt-4 flex w-full items-center justify-center gap-1 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-700"
            >
              Следующая фраза
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </Card>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">Последние попытки</p>
        <div className="flex flex-col gap-2">
          {mockVoiceHistory.map((attempt) => (
            <Card key={attempt.id} className="flex items-center justify-between py-2.5">
              <div>
                <p dir="rtl" lang="ar" className="font-arabic text-lg text-slate-900">
                  {attempt.phraseArabic}
                </p>
                <p className="text-xs text-slate-400">{attempt.timestamp}</p>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-medium',
                  attempt.score >= 85
                    ? 'bg-brand-50 text-brand-700'
                    : 'bg-amber-50 text-amber-700',
                )}
              >
                {attempt.score}%
              </span>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
