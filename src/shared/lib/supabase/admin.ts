import { createClient as createSupabaseClient } from '@supabase/supabase-js';

import { env } from '@/shared/config/env';

let cachedAdminClient: ReturnType<typeof createSupabaseClient> | null = null;

/**
 * Клиент с сервисной ролью — обходит RLS. Использовать ТОЛЬКО на сервере
 * (Server Actions / Route Handlers), никогда не передавать в браузер.
 * Нужен для операций, которые не должны зависеть от прав конкретного
 * пользователя — например, загрузка PDF в приватный бакет администратором.
 */
export function getSupabaseAdminClient() {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY не задан. Добавьте его в .env.local (см. .env.example).',
    );
  }

  if (!cachedAdminClient) {
    cachedAdminClient = createSupabaseClient(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
  }

  return cachedAdminClient;
}
