import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Flame } from 'lucide-react';

import {
  mockDueReviewCount,
  mockTodayLesson,
  mockUser,
  mockWeekActivity,
} from '@/features/progress/mock-data';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';

export const metadata: Metadata = { title: 'Главная' };

const WEEKDAY_LABELS = ['П', 'В', 'С', 'Ч', 'П', 'С', 'В'];

export default function DashboardPage() {
  const goalPercent = Math.min(
    100,
    Math.round((mockUser.todayMinutesDone / mockUser.todayGoalMinutes) * 100),
  );
  const last7 = mockWeekActivity.slice(-7);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Добрый день,</p>
          <h1 className="text-xl font-semibold text-slate-900">
            {mockUser.displayName}
          </h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700">
          <Flame className="h-4 w-4" strokeWidth={2.2} />
          {mockUser.currentStreak}
        </div>
      </div>

      {/* Цель на сегодня */}
      <Card>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Цель на сегодня</span>
          <span className="text-slate-500">
            {mockUser.todayMinutesDone} / {mockUser.todayGoalMinutes} мин
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${goalPercent}%` }}
          />
        </div>
      </Card>

      {/* Урок дня */}
      <Link href="/lesson">
        <Card className="border-brand-100 bg-brand-50/60 transition-colors active:bg-brand-50">
          <div className="flex items-center justify-between">
            <div>
              <Badge>Урок дня</Badge>
              <p className="mt-2 font-medium text-slate-900">
                {mockTodayLesson.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {mockTodayLesson.moduleTitle} · {mockTodayLesson.exerciseCount}{' '}
                заданий · ~{mockTodayLesson.estimatedMinutes} мин
              </p>
            </div>
            <ChevronRight className="h-5 w-5 flex-shrink-0 text-brand-500" />
          </div>
        </Card>
      </Link>

      {/* Повторение */}
      <Link href="/review">
        <Card className="transition-colors active:bg-slate-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900">Повторение слов</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {mockDueReviewCount} слов ждут повторения
              </p>
            </div>
            <ChevronRight className="h-5 w-5 flex-shrink-0 text-slate-400" />
          </div>
        </Card>
      </Link>

      {/* Неделя активности */}
      <Card>
        <p className="mb-3 text-sm font-medium text-slate-700">Эта неделя</p>
        <div className="flex justify-between">
          {last7.map((active, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div
                className={
                  'h-8 w-8 rounded-full ' +
                  (active ? 'bg-brand-500' : 'bg-slate-100')
                }
              />
              <span className="text-[11px] text-slate-400">
                {WEEKDAY_LABELS[i]}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <p dir="rtl" lang="ar" className="font-arabic text-center text-lg text-slate-400">
        استمر، أنت تتقدم
      </p>
    </div>
  );
}
