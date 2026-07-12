export const mockUser = {
  displayName: 'Камила',
  currentStreak: 6,
  longestStreak: 14,
  wordsLearned: 128,
  todayGoalMinutes: 15,
  todayMinutesDone: 9,
};

// true = день с активностью, за последние 14 дней (индекс 13 — сегодня)
export const mockWeekActivity = [
  false, true, true, true, false, true, true,
  true, true, false, true, true, true, true,
];

export const mockTodayLesson = {
  id: 'lesson-12',
  title: 'Приветствия и знакомство',
  moduleTitle: 'Модуль 2 · Повседневное общение',
  exerciseCount: 8,
  estimatedMinutes: 7,
};

export const mockDueReviewCount = 14;
