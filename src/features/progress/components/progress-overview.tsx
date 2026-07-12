import { Award, Flame, Target } from 'lucide-react';

import { mockActivityGrid, mockSkillProgress, mockStats } from '../mock-stats';
import { Card } from '@/shared/ui/card';

const STAT_ITEMS = [
  { icon: Flame, label: 'Серия дней', value: `${mockStats.currentStreak}` },
  { icon: Award, label: 'Лучшая серия', value: `${mockStats.longestStreak}` },
  { icon: Target, label: 'Точность', value: `${mockStats.accuracyPercent}%` },
];

export function ProgressOverview() {
  const wordsPercent = Math.round(
    (mockStats.wordsLearned / mockStats.wordsTotal) * 100,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2.5">
        {STAT_ITEMS.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="flex flex-col items-center gap-1 py-4 text-center">
            <Icon className="h-4 w-4 text-brand-500" />
            <p className="text-lg font-semibold text-slate-900">{value}</p>
            <p className="text-[11px] text-slate-400">{label}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Слов изучено</span>
          <span className="text-slate-500">
            {mockStats.wordsLearned} / {mockStats.wordsTotal}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-brand-500"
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
                  className="h-full rounded-full bg-brand-400"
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
