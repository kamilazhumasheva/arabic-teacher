import { Award, Flame, Target } from 'lucide-react';

import { mockActivityGrid, mockSkillProgress, mockStats } from '../mock-stats';
import { Card } from '@/shared/ui/card';

export interface ProgressOverviewProps {
  currentStreak: number;
  longestStreak: number;
  wordsLearned: number;
  wordsTotal: number;
}

export function ProgressOverview({
  currentStreak,
  longestStreak,
  wordsLearned,
  wordsTotal,
}: ProgressOverviewProps) {
  const statItems = [
    { icon: Flame, label: 'Серия дней', value: `${currentStreak}` },
    { icon: Award, label: 'Лучшая серия', value: `${longestStreak}` },
    // Точность ответов пока не считается (нет хранения "правильно/неправильно"
    // по попытке, только производное состояние SM-2) — остаётся условной.
    { icon: Target, label: 'Точность', value: `${mockStats.accuracyPercent}%` },
  ];
  const wordsPercent = wordsTotal > 0 ? Math.round((wordsLearned / wordsTotal) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2.5">
        {statItems.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex flex-col items-center gap-1 py-4 text-center">
            <Icon className="text-brand-500 h-4 w-4" />
            <p className="text-lg font-semibold text-slate-900">{value}</p>
            <p className="text-[11px] text-slate-400">{label}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Слов изучено</span>
          <span className="text-slate-500">
            {wordsLearned} / {wordsTotal}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="bg-brand-500 h-full rounded-full"
            style={{ width: `${wordsPercent}%` }}
          />
        </div>
      </Card>

      <Card>
        <p className="mb-3 text-sm font-medium text-slate-700">Прогресс по навыкам</p>
        <div className="flex flex-col gap-3">
          {mockSkillProgress.map((skill) => (
            <div key={skill.label}>
              <div className="mb-1 flex justify-between text-xs text-slate-500">
                <span>{skill.label}</span>
                <span>{skill.percent}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="bg-brand-400 h-full rounded-full"
                  style={{ width: `${skill.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <p className="mb-3 text-sm font-medium text-slate-700">Активность за 4 недели</p>
        <div className="grid grid-cols-7 gap-1.5">
          {mockActivityGrid.map((active, i) => (
            <div
              key={i}
              className={
                'aspect-square rounded-[4px] ' +
                (active ? 'bg-brand-500' : 'bg-slate-100')
              }
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
