-- Приватный бакет для загруженных PDF учебников. Публичного доступа нет
-- (public = false) — загрузка и чтение файлов идут через серверный
-- клиент с сервисной ролью (src/shared/lib/supabase/admin.ts), который
-- обходит RLS, поэтому отдельные политики на storage.objects для этого
-- бакета сейчас не нужны.

insert into storage.buckets (id, name, public)
values ('textbooks', 'textbooks', false)
on conflict (id) do nothing;
