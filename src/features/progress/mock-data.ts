// Время в приложении пока нигде не отслеживается — цель на день и
// прогресс по ней остаются условными (см. docs/ROADMAP.md).
export const mockUser = {
  todayGoalMinutes: 15,
  todayMinutesDone: 9,
};

// true = день с активностью, за последние 14 дней (индекс 13 — сегодня)
export const mockWeekActivity = [
  false,
  true,
  true,
  true,
  false,
  true,
  true,
  true,
  true,
  false,
  true,
  true,
  true,
  true,
];
