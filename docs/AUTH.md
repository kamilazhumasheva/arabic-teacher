# Модуль авторизации

## Поток

1. Пользователь заходит на `/register`, заполняет форму
   (`RegisterForm` -> `signUpAction` -> `supabase.auth.signUp`).
2. Supabase Auth отправляет письмо со ссылкой подтверждения на
   `${NEXT_PUBLIC_SITE_URL}/auth/callback`.
3. Route Handler `src/app/auth/callback/route.ts` обменивает `code` на
   сессию (`exchangeCodeForSession`) и редиректит на `/dashboard`.
4. Триггер БД `supabase/migrations/0001_handle_new_user.sql` (расширенный
   в `0002_seed_user_settings_on_signup.sql`) создаёт строки в
   `public.users` и `public.user_settings` при появлении новой строки в
   `auth.users` — без этого внешние ключи Prisma-моделей (`user_progress`,
   `srs_reviews`, `user_streaks`, `homework`, `user_settings`) не на что
   было бы ссылаться.
5. Вход — `/login` -> `LoginForm` -> `signInAction` ->
   `supabase.auth.signInWithPassword`.
6. Вход через Google — кнопка `GoogleSignInButton` вызывает
   `signInWithGoogleAction`, который получает URL авторизации Google от
   Supabase (`signInWithOAuth`) и делает `redirect()` на него. После
   согласия пользователя Google возвращает браузер на тот же
   `/auth/callback`, что и для email-потока — код обмена на сессию общий
   для обоих способов входа.
7. Выход — `LogoutButton` (форма без JS, вызывает `signOutAction`).

## Настройка Google OAuth в Supabase Dashboard

Это внешняя настройка — выполняется вручную, не из кода:

1. В [Google Cloud Console](https://console.cloud.google.com/) создайте
   OAuth 2.0 Client ID (тип — Web application).
2. Authorized redirect URI укажите как
   `https://<ваш-проект>.supabase.co/auth/v1/callback` (этот URL
   Supabase покажет сам в Dashboard на следующем шаге).
3. В Supabase Dashboard: **Authentication → Providers → Google** —
   включите провайдер, вставьте Client ID и Client Secret из шага 1.
4. Убедитесь, что `http://localhost:3000/auth/callback` (и продовый
   эквивалент) добавлен в **Authentication → URL Configuration → Redirect
   URLs** — тот же список, что уже используется для подтверждения email.

Никаких Google-ключей в `.env.local` не нужно — секрет хранится в
Supabase, приложение обращается к нему через `signInWithOAuth`.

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
   по умолчанию); Google настраивается отдельно, см. раздел выше.
2. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (для прод — ваш домен)
   - Redirect URLs: добавить `http://localhost:3000/auth/callback`
     (и продовый эквивалент)
3. Для локальной разработки без настройки почтового провайдера можно
   временно отключить **Confirm email** в Authentication → Providers →
   Email, чтобы регистрация сразу создавала активную сессию.

## Применение триггера

```bash
npm run db:push   # создаёт таблицы, включая public.users и public.user_settings
# затем выполнить по порядку в Supabase Dashboard -> SQL Editor
# (или через supabase db push, если используется Supabase CLI):
#   supabase/migrations/0001_handle_new_user.sql
#   supabase/migrations/0002_seed_user_settings_on_signup.sql
```

## Известные ограничения / что дальше

- Восстановление пароля (`resetPasswordForEmail`) не реализовано —
  добавить отдельным PR при необходимости.
- Из OAuth-провайдеров подключён только Google; другие (Apple, GitHub и
  т.п.) добавляются аналогично через `signInWithOAuth({ provider: ... })`.
- RLS-политики на таблицах `public.*` пока не включены: приложение
  обращается к базе через Prisma по прямому соединению (`DATABASE_URL`),
  минуя PostgREST, поэтому RLS не критична для текущей схемы доступа. Если
  в будущем появятся клиентские запросы к базе через supabase-js с anon-key,
  RLS нужно будет включить до этого момента.
- Роли пользователей (обычный / администратор) пока не реализованы —
  `/admin` защищён только проверкой наличия сессии, см. TODO в
  `src/app/admin/layout.tsx`.
