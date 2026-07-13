import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Flame } from 'lucide-react';
import { redirect } from 'next/navigation';

import { mockUser, mockWeekActivity } from '@/features/progress/mock-data';
import { getUserById } from '@/server/repositories/user.repository';
import { getTodaysLesson } from '@/server/services/lesson.service';
import { getReviewQueue } from '@/server/services/srs.service';
import { getStreakForUser } from '@/server/services/streak.service';
import { createClient } from '@/shared/lib/supabase/server';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';

export const metadata: Metadata = { title: 'Главная' };

const WEEKDAY_LABELS = ['П', 'В', 'С', 'Ч', 'П', 'С', 'В'];

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const [dbUser, streak, reviewQueue, todaysLesson] = await Promise.all([
    getUserById(user.id),
    getStreakForUser(user.id),
    getReviewQueue(user.id),
    getTodaysLesson(user.id),
  ]);

  const displayName = dbUser?.displayName || dbUser?.email || 'Здравствуйте';
  // Время в приложении пока нигде не отслеживается — цель на день и
  // прогресс по ней остаются условными данными (см. docs/ROADMAP.md).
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
          <h1 className="text-xl font-semibold text-slate-900">{displayName}</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700">
          <Flame className="h-4 w-4" strokeWidth={2.2} />
          {streak.currentStreak}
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
            className="bg-brand-500 h-full rounded-full transition-all"
            style={{ width: `${goalPercent}%` }}
          />
        </div>
      </Card>

      {/* Урок дня */}
      {todaysLesson ? (
        <Link href="/lesson">
          <Card className="border-brand-100 bg-brand-50/60 active:bg-brand-50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <Badge>Урок дня</Badge>
                <p className="mt-2 font-medium text-slate-900">{todaysLesson.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {todaysLesson.moduleTitle} · {todaysLesson.exercises.length} заданий
                </p>
              </div>
              <ChevronRight className="text-brand-500 h-5 w-5 flex-shrink-0" />
            </div>
          </Card>
        </Link>
      ) : null}

      {/* Повторение */}
      <Link href="/review">
        <Card className="transition-colors active:bg-slate-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900">Повторение слов</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {reviewQueue.length === 0
                  ? 'Всё повторено — новых карточек пока нет'
                  : `${reviewQueue.length} слов ждут повторения`}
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
                  'h-8 w-8 rounded-full ' + (active ? 'bg-brand-500' : 'bg-slate-100')
                }
              />
              <span className="text-[11px] text-slate-400">{WEEKDAY_LABELS[i]}</span>
            </div>
          ))}
        </div>
      </Card>

      <p dir="rtl" lang="ar" className="font-arabic text-center text-lg text-slate-400">
        اسْتَمِرَّ، أَنْتَ تَتَقَدَّم
      </p>
    </div>
  );
}
