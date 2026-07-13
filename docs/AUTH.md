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
  (`PROTECTED_PREFIXES` — весь мобильный шелл `(app)` и `/admin`) и
  пользователь не авторизован;
- редиректит уже авторизованного пользователя с `/login` и `/register`
  на `/dashboard`.

Страницы `/vocabulary` и `/review` дополнительно проверяют пользователя
на сервере (нужен `userId` для запроса своих данных) — это заодно защита
в глубину, а не дублирование ради дублирования: если однажды matcher
middleware изменится и перестанет покрывать путь, страница всё равно не
отдаст защищённый контент неавторизованному пользователю.

## Роли и `/admin`

`User.role` (`Role` — `USER | ADMIN`, по умолчанию `USER`) — единственное
отличие администратора от обычного пользователя. Проверка живёт в
`src/app/admin/layout.tsx` (`isAdmin()` из
`src/server/services/auth.service.ts`), а не в middleware: она обращается
к Prisma, а Prisma требует Node.js runtime, тогда как middleware в
Next.js по умолчанию выполняется на Edge. Поэтому middleware пропускает
на `/admin` любого авторизованного пользователя, а уже layout решает,
показывать контент или редиректить на `/dashboard`.

Self-serve UI для получения роли ADMIN намеренно нет. Единственный способ
— владелец базы запускает сид с указанным email уже зарегистрированного
пользователя:

```bash
ADMIN_EMAIL=you@example.com npm run db:seed
```

Сид идемпотентен и безопасен для повторного запуска — обновляет только
роль пользователя с этим email, остальной демо-контент не дублируется.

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
# (или через prisma db execute --schema prisma/schema.prisma --file <путь>):
#   supabase/migrations/0001_handle_new_user.sql
#   supabase/migrations/0002_seed_user_settings_on_signup.sql
```

**Первый прогон на реальном проекте нашёл баг** (исправлен в обоих
файлах): исходный `INSERT` не заполнял `updated_at`. Для Prisma-поля
`@updatedAt` (в отличие от `@default(now())` на `createdAt`) нет
DEFAULT на уровне колонки — это чисто клиентская логика Prisma. Без
явного `updated_at = now()` в `INSERT` регистрация падала с `500`
(`null value in column "updated_at" violates not-null constraint`) —
то есть регистрация была сломана с самого начала, просто это не
проверялось на реальной базе.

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
- RLS остаётся без ролевых политик даже после появления `User.role` — роль
  проверяется в коде (`isAdmin()`), а не на уровне БД. Если в будущем к
  таблицам появится прямой доступ через supabase-js с anon-key (см. пункт
  выше про RLS), понадобятся отдельные политики для ADMIN.
