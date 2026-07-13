# Arabic App

Веб-приложение для изучения арабского языка: словарь с интервальным
повторением (SRS), грамматика, аудирование и практика письма — для всех
уровней, от алфавита до продвинутой грамматики.

## Стек

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Postgres,
Auth, Storage) · Prisma · Vitest

Подробнее — в [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

## Быстрый старт

### 1. Требования

- Node.js 22+ (см. `.nvmrc`; при наличии `nvm`: `nvm use`)
- Аккаунт [Supabase](https://supabase.com) (бесплатного тира достаточно для старта)

### 2. Установка

```bash
git clone <url-вашего-репозитория>
cd arabic-app
npm install
```

### 3. Переменные окружения

```bash
cp .env.example .env.local
```

Заполните `.env.local` данными из Supabase: Project Settings → API (URL,
anon key, service role key) и Project Settings → Database (connection
strings для `DATABASE_URL` и `DIRECT_URL`).

### 4. База данных

```bash
npm run db:generate   # сгенерировать Prisma Client
npm run db:push       # применить schema.prisma к базе
npm run db:seed       # (опционально) наполнить демо-данными
```

### 5. Авторизация

Примените SQL-триггер синхронизации пользователей и настройте redirect
URL в Supabase Dashboard — шаги описаны в
[`docs/AUTH.md`](./docs/AUTH.md).

### 6. ИИ-преподаватель

Добавьте `ANTHROPIC_API_KEY` в `.env.local` — без него приложение
работает, но чат с ИИ отвечает ошибкой. Подробности —
[`docs/AI_TUTOR.md`](./docs/AI_TUTOR.md).

### 7. Запуск

```bash
npm run dev
```

Приложение — на [http://localhost:3000](http://localhost:3000).

## Скрипты

| Команда                                                       | Назначение                       |
| ------------------------------------------------------------- | -------------------------------- |
| `npm run dev`                                                 | Локальная разработка (Turbopack) |
| `npm run build` / `start`                                     | Продакшн-сборка и запуск         |
| `npm run lint` / `lint:fix`                                   | ESLint                           |
| `npm run format` / `format:check`                             | Prettier                         |
| `npm run typecheck`                                           | Проверка типов без сборки        |
| `npm test`                                                    | Vitest (unit-тесты)              |
| `npm run db:migrate` \| `db:push` \| `db:studio` \| `db:seed` | Prisma                           |

## Структура проекта

```
src/
├── app/               # маршруты Next.js (App Router) — тонкий слой
├── features/          # UI и логика по доменам: auth, vocabulary, grammar,
│                       srs, writing-practice, audio, progress
├── server/
│   ├── repositories/  # единственный слой, обращающийся к Prisma/Supabase
│   └── services/      # бизнес-логика
└── shared/            # UI-kit, конфиг, утилиты, Supabase-клиенты
```

Полное описание — в [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

## Экраны приложения

Все экраны из `src/app/(app)/` используют общую мобильную оболочку с
нижней навигацией (`src/app/(app)/layout.tsx`) и защищены middleware —
чтобы их открыть, сначала войдите через `/login` или зарегистрируйтесь
на `/register`.

| Маршрут       | Экран           | Статус данных                                                                                          |
| ------------- | --------------- | ------------------------------------------------------------------------------------------------------ |
| `/dashboard`  | Главная         | реальная серия дней, урок дня и очередь повторения; цель на день и недельная сетка — тестовые          |
| `/lesson`     | Ежедневный урок | реальные задания из БД (`Lesson.exercises`), прохождение сохраняется                                   |
| `/vocabulary` | Словарь         | реальные слова из БД, поиск и фильтр работают локально                                                 |
| `/review`     | Повторение      | реальная очередь SRS (SM-2), см. `docs/ROADMAP.md`                                                     |
| `/reading`    | Чтение          | реальные тексты из БД (`ReadingPassage`)                                                               |
| `/grammar`    | Грамматика      | реальные темы из БД (`GrammarTopic`)                                                                   |
| `/chat`       | Чат с ИИ        | реальные ответы Claude API (см. `docs/AI_TUTOR.md`)                                                    |
| `/progress`   | Прогресс        | реальная серия дней и «слов изучено»; точность, навыки и сетка активности — тестовые                   |
| `/writing`    | Письмо          | реальные буквы из БД (`WritingExercise`), canvas не проверен вживую в браузере — см. `docs/ROADMAP.md` |
| `/quran`      | Коран           | реальные суры из БД (`Surah`), см. `docs/ROADMAP.md`                                                   |
| `/voice`      | Голос           | тестовые данные — нужен сторонний API оценки произношения                                              |
| `/pdf`        | Материалы       | тестовые данные — нужны реальные PDF-файлы                                                             |
| `/settings`   | Настройки       | локальное состояние + реальный выход из аккаунта                                                       |
| `/more`       | Ещё             | ссылки на Чтение/Грамматику/Письмо/Чат/Прогресс/Настройки                                              |

Подключение реальных данных — по мере прохождения фаз в
[`docs/ROADMAP.md`](./docs/ROADMAP.md).

## Документация

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — архитектура и стек
- [`docs/DATABASE.md`](./docs/DATABASE.md) — модель данных
- [`docs/AUTH.md`](./docs/AUTH.md) — модуль авторизации
- [`docs/AI_TUTOR.md`](./docs/AI_TUTOR.md) — ИИ-преподаватель (Claude API)
- [`docs/TEXTBOOKS.md`](./docs/TEXTBOOKS.md) — загрузка учебников и генерация уроков
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — чек-лист публикации
- [`docs/ROADMAP.md`](./docs/ROADMAP.md) — фазы разработки

## Статус проекта

Личный пет-проект, разрабатывается поэтапно одним разработчиком. Текущая
фаза — см. [`docs/ROADMAP.md`](./docs/ROADMAP.md).

## Лицензия

[MIT](./LICENSE)
