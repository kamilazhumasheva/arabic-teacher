# Чек-лист публикации (Vercel + Supabase)

Собрано из шагов, разбросанных по `README.md`, `docs/AUTH.md`,
`docs/AI_TUTOR.md` и `docs/TEXTBOOKS.md` — здесь единый порядок действий
от пустого Supabase-проекта до рабочего продакшен-деплоя.

## 1. Supabase

1. Создайте проект на [supabase.com](https://supabase.com).
2. Project Settings → API — скопируйте `URL`, `anon key`, `service_role key`.
3. Project Settings → Database — скопируйте connection strings для
   `DATABASE_URL` (pooled) и `DIRECT_URL` (direct).
4. Authentication → URL Configuration:
   - Site URL: ваш продакшен-домен (например, `https://arabic-app.vercel.app`)
   - Redirect URLs: добавьте `https://<домен>/auth/callback`
5. (Опционально) Authentication → Providers → Google — настройте по
   шагам из [`docs/AUTH.md`](./AUTH.md#настройка-google-oauth-в-supabase-dashboard).

## 2. База данных

Выполните по порядку, подключившись `DATABASE_URL` из шага 1
(локально с реальными `.env.local`, до деплоя):

```bash
npm install
npm run db:push
```

Затем в Supabase Dashboard → SQL Editor выполните по порядку:

```
supabase/migrations/0001_handle_new_user.sql
supabase/migrations/0002_seed_user_settings_on_signup.sql
supabase/migrations/0003_create_textbooks_bucket.sql
```

## 3. Переменные окружения на Vercel

Project Settings → Environment Variables — добавьте все ключи из
`.env.example`:

| Переменная | Обязательна | Комментарий |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | да | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | да | |
| `SUPABASE_SERVICE_ROLE_KEY` | да, если используется загрузка учебников | секрет, не должен попасть в клиент |
| `DATABASE_URL` | да | pooled-строка подключения |
| `DIRECT_URL` | да (для `prisma migrate`) | |
| `NEXT_PUBLIC_SITE_URL` | да | продакшен-домен, без слэша на конце |
| `ANTHROPIC_API_KEY` | да, если нужен чат с ИИ | без него чат отвечает понятной ошибкой, остальное приложение работает |
| `ANTHROPIC_MODEL` | нет | по умолчанию `claude-sonnet-5` |

## 4. Деплой

1. Импортируйте репозиторий в Vercel (Framework Preset: Next.js — определится автоматически).
2. Build Command и Install Command можно оставить по умолчанию —
   `npm run build` / `npm install`; `prisma generate` уже вызывается
   автоматически через `postinstall` в `package.json`.
3. Запустите деплой.

## 5. После первого деплоя

- Зарегистрируйте тестового пользователя через `/register` — проверьте,
  что письмо подтверждения приходит и `/auth/callback` работает на
  реальном домене.
- Проверьте вход через Google, если настраивали.
- Загрузите тестовый PDF на `/admin/textbooks` — проверьте статус
  «готов» и генерацию черновика урока.
- Откройте `/api/health` — должен вернуть `{ "status": "ok" }`.

## Известные ограничения на момент публикации

Эти пункты не блокируют первый деплой, но стоит держать в голове:

- **Нет проверки роли администратора** — любой залогиненный пользователь
  может открыть `/admin`. Для публичного запуска это нужно закрыть в
  первую очередь (см. TODO в `src/app/admin/layout.tsx`).
- **Большинство экранов работает на тестовых данных**, а не на реальных
  запросах к БД — статус по каждому экрану см. в README, таблица «Экраны
  приложения».
- **Нет rate limiting** на `/api/chat` и загрузку учебников — оба
  защищены только проверкой сессии. Для публичного трафика стоит
  добавить лимиты (например, через Vercel Edge Config или Upstash).
- **Ошибки не отправляются в систему мониторинга** — `src/app/error.tsx`
  сейчас только логирует в консоль. Подключение Sentry или аналога —
  отдельная задача.
