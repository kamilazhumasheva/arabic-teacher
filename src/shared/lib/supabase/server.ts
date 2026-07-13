import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';
import { cookies } from 'next/headers';

import { env } from '@/shared/config/env';

/**
 * Supabase-клиент для Server Components, Server Actions и Route Handlers.
 * Обязательно создавать новый инстанс на каждый запрос — клиент не переиспользуется.
 */
export async function createClient() {
  const cookieStore = await cookies();

  // Явная аннотация нужна из-за двух перегрузок createServerClient
  // (устаревшая get/set/remove и текущая getAll/setAll) — без неё
  // TypeScript не может вывести тип параметра setAll.
  const cookieMethods: CookieMethodsServer = {
    getAll() {
      return cookieStore.getAll();
    },
    setAll(cookiesToSet) {
      try {
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options),
        );
      } catch {
        // Вызов из Server Component без возможности записи — безопасно
        // игнорировать, если сессия обновляется в middleware.
      }
    },
  };

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { cookies: cookieMethods },
  );
}
