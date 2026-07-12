# Модель данных

Актуальная схема — в [`prisma/schema.prisma`](../prisma/schema.prisma).
Здесь — концептуальное описание сущностей и связей.

## Сущности

- **User** — зеркало `auth.users` Supabase (тот же UUID), профиль пользователя.
- **Course → Module → Lesson** — иерархия курса. `Lesson` типизирован
  (`VOCABULARY | GRAMMAR | WRITING | LISTENING`).
- **VocabularyWord** — слово: арабское написание, транслитерация, перевод,
  ссылка на `AudioAsset`.
- **GrammarTopic** — тема грамматики с объяснением и примерами (JSON).
- **WritingExercise** — эталонная последовательность штрихов для буквы.
- **AudioAsset** — метаданные аудио (путь в Supabase Storage, диктор, MSA/диалект).
- **UserProgress** — прохождение конкретного урока конкретным пользователем.
- **SrsReview** — состояние интервального повторения слова для пользователя
  (алгоритм SM-2 на старте: `easeFactor`, `intervalDays`, `repetitions`,
  `nextReviewDate`).
- **UserStreak** — текущая и лучшая серия дней подряд.

## Связи

- `User` 1—N `UserProgress` N—1 `Lesson`
- `User` 1—N `SrsReview` N—1 `VocabularyWord`
- `Course` 1—N `Module` 1—N `Lesson`

## Почему PostgreSQL, а не NoSQL

Учебный контент структурирован и иерархичен (курс → модуль → урок), связи
между сущностями чёткие и не меняются на лету — это классический случай
для реляционной модели с внешними ключами и целостностью на уровне БД.

## Миграции

```bash
npm run db:migrate   # создать и применить миграцию в dev
npm run db:push      # применить schema.prisma без миграции (быстрые итерации)
npm run db:seed      # наполнить демо-данными
npm run db:studio    # GUI для просмотра данных
```
