import { type NextRequest } from 'next/server';

import { updateSession } from '@/shared/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Применяем ко всем путям, кроме статики и файлов изображений,
     * чтобы не тратить время на обновление сессии там, где это не нужно.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
