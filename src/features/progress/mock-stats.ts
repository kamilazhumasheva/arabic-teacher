// Пройденные уроки и точность ответов пока не считаются из реальных
// данных (нет модели для точности по попытке, а UserProgress ещё нигде
// не записывается — см. docs/ROADMAP.md) — остаются условными.
export const mockStats = {
  lessonsCompleted: 23,
  accuracyPercent: 87,
};

export const mockSkillProgress = [
  { label: 'Словарь', percent: 32 },
  { label: 'Грамматика', percent: 18 },
  { label: 'Чтение', percent: 24 },
  { label: 'Аудирование', percent: 10 },
];

// 28 дней: true = была активность (для сетки 4 недели x 7 дней)
export const mockActivityGrid: boolean[] = [
  false,
  true,
  true,
  false,
  true,
  true,
  true,
  true,
  true,
  true,
  false,
  true,
  true,
  true,
  false,
  false,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  false,
  true,
  true,
];
