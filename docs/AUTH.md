# Модуль авторизации

## Поток

1. Пользователь заходит на `/register`, заполняет форму
   (`RegisterForm` -> `signUpAction` -> `supabase.auth.signUp`).
2. Supabase Auth отправляет письмо со ссылкой подтверждения на
   `${NEXT_PUBLIC_SITE_URL}/auth/callback`.
3. Route Handler `src/app/auth/callback/route.ts` обменивает `code` на
   сессию (`exchangeCodeForSession`) и редиректит на `/dashboard`.
4. Триггер БД `supabase/migrations/0001_handle_new_user.sql` создаёт
   строку в `public.users` при появлении новой строки в `auth.users` —
   без этого внешние ключи Prisma-моделей (`user_progress`, `srs_reviews`,
   `user_streaks`) не на что было бы ссылаться.
5. Вход — `/login` -> `LoginForm` -> `signInAction` ->
   `supabase.auth.signInWithPassword`.
6. Выход — `LogoutButton` (форма без JS, вызывает `signOutAction`).

## Защита маршрутов

`src/middleware.ts` на каждый запрос вызывает `updateSession`
(`src/shared/lib/supabase/middleware.ts`), которая:

- обновляет истёкший auth-токен;
- редиректит на `/login?next=<путь>`, если маршрут защищён
  (`PROTECTED_PREFIXES`, сейчас — только `/dashboard`) и пользователь не
  авторизован;
- редиректит уже авторизованного пользователя с `/login` и `/register`
  на `/dashboard`.

Страница `/dashboard` дополнительно проверяет пользователя на сервере —
это защита в глубину, а не дублирование ради дублирования: если однажды
matcher middleware изменится и перестанет покрывать этот путь, страница
всё равно не отдаст защищённый контент неавторизованному пользователю.

Список защищённых маршрутов расширяется по мере готовности разделов —
сейчас `/vocabulary`, `/grammar`, `/writing`, `/courses` остаются
публичными заглушками и не в `PROTECTED_PREFIXES`.

## Настройка в Supabase Dashboard

1. **Authentication → Providers** — Email должен быть включён (включён
   по умолчанию).
2. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (для прод — ваш домен)
   - Redirect URLs: добавить `http://localhost:3000/auth/callback`
     (и продовый эквивалент)
3. Для локальной разработки без настройки почтового провайдера можно
   временно отключить **Confirm email** в Authentication → Providers →
   Email, чтобы регистрация сразу создавала активную сессию.

## Применение триггера

```bash
npm run db:push   # создаёт таблицы, включая public.users
# затем выполнить supabase/migrations/0001_handle_new_user.sql
# в Supabase Dashboard -> SQL Editor (или через supabase db push,
# если используется Supabase CLI с локальным проектом)
```

## Известные ограничения / что дальше

- Восстановление пароля (`resetPasswordForEmail`) не реализовано —
  добавить отдельным PR при необходимости.
- Вход через OAuth-провайдеров (Google и т.п.) не реализован.
- RLS-политики на таблицах `public.*` пока не включены: приложение
  обращается к базе через Prisma по прямому соединению (`DATABASE_URL`),
  минуя PostgREST, поэтому RLS не критична для текущей схемы доступа. Если
  в будущем появятся клиентские запросы к базе через supabase-js с anon-key,
  RLS нужно будет включить до этого момента.
