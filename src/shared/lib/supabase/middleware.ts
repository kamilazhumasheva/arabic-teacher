import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';

import { env } from '@/shared/config/env';

// TODO: '/admin' здесь означает только «нужна сессия», НЕ проверку роли.
// Перед реальным использованием — добавить проверку role === 'admin'
// (см. TODO в src/app/admin/layout.tsx).
const PROTECTED_PREFIXES = [
  '/dashboard',
  '/lesson',
  '/vocabulary',
  '/review',
  '/reading',
  '/grammar',
  '/chat',
  '/progress',
  '/settings',
  '/more',
  '/pdf',
  '/voice',
  '/quran',
  '/admin',
];
const AUTH_PREFIXES = ['/login', '/register'];

/**
 * Обновляет сессию Supabase на каждом запросе, синхронизирует cookies
 * между запросом и ответом, и защищает приватные маршруты редиректом.
 * Вызывается из src/middleware.ts.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Обязательный вызов — обновляет истёкший auth-токен, если нужно.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );
  const isAuthRoute = AUTH_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (isProtectedRoute && !user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}
