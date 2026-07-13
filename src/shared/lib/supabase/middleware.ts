import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';

import { env } from '@/shared/config/env';

// '/admin' здесь означает только «нужна сессия», не проверку роли — сама
// проверка role === 'ADMIN' живёт в src/app/admin/layout.tsx, а не тут,
// потому что она идёт через Prisma (Node.js runtime), а middleware
// выполняется на Edge, где Prisma-клиент недоступен без Data Proxy.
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
  '/writing',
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

  // Явная аннотация нужна из-за двух перегрузок createServerClient
  // (устаревшая get/set/remove и текущая getAll/setAll) — без неё
  // TypeScript не может вывести тип параметра setAll.
  const cookieMethods: CookieMethodsServer = {
    getAll() {
      return request.cookies.getAll();
    },
    setAll(cookiesToSet) {
      cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      cookiesToSet.forEach(({ name, value, options }) =>
        response.cookies.set(name, value, options),
      );
    },
  };

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { cookies: cookieMethods },
  );

  // Обязательный вызов — обновляет истёкший auth-токен, если нужно.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );
  const isAuthRoute = AUTH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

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
