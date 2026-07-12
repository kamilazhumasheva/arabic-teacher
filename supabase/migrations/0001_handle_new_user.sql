-- Синхронизирует auth.users -> public.users, чтобы внешние ключи,
-- которыми управляет Prisma (user_progress, srs_reviews, user_streaks),
-- всегда указывали на существующую строку.
--
-- Применять ПОСЛЕ того, как таблица public.users создана Prisma
-- (npm run db:push или db:migrate). Способ применения:
--   - через Supabase Dashboard -> SQL Editor, либо
--   - supabase db push (если используется Supabase CLI)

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

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();
