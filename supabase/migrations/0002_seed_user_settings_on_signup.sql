-- Расширяет триггер регистрации из 0001_handle_new_user.sql: теперь при
-- появлении новой строки в auth.users дополнительно создаётся строка
-- в public.user_settings с настройками по умолчанию.
--
-- Применять ПОСЛЕ того, как таблица public.user_settings создана Prisma
-- (npm run db:push, схема уже включает модель UserSettings).
-- Если 0001_handle_new_user.sql уже был применён к вашей базе раньше —
-- этот файл достаточно выполнить отдельно, CREATE OR REPLACE FUNCTION
-- безопасно переопределяет существующую функцию.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, display_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'display_name'
  )
  on conflict (id) do nothing;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Триггер on_auth_user_created уже существует (создан в 0001) и не
-- нуждается в пересоздании — CREATE OR REPLACE FUNCTION достаточно,
-- так как триггер лишь вызывает функцию по имени.
