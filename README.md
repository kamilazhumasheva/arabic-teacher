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

| Команда | Назначение |
|---|---|
| `npm run dev` | Локальная разработка (Turbopack) |
| `npm run build` / `start` | Продакшн-сборка и запуск |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` / `format:check` | Prettier |
| `npm run typecheck` | Проверка типов без сборки |
| `npm test` | Vitest (unit-тесты) |
| `npm run db:migrate` \| `db:push` \| `db:studio` \| `db:seed` | Prisma |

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

| Маршрут | Экран | Статус данных |
|---|---|---|
| `/dashboard` | Главная | тестовые данные |
| `/lesson` | Ежедневный урок | тестовые упражнения, интерактивный плеер |
| `/vocabulary` | Словарь | тестовые слова, поиск и фильтр работают локально |
| `/review` | Повторение | тестовая очередь карточек SRS |
| `/reading` | Чтение | тестовые тексты |
| `/grammar` | Грамматика | тестовые темы |
| `/chat` | Чат с ИИ | реальные ответы Claude API (см. `docs/AI_TUTOR.md`) |
| `/progress` | Прогресс | тестовая статистика |
| `/settings` | Настройки | локальное состояние + реальный выход из аккаунта |
| `/more` | Ещё | ссылки на Чтение/Грамматику/Чат/Прогресс/Настройки |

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
