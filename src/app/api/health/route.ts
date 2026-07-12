import { NextResponse } from 'next/server';

/**
 * Простой health-check для мониторинга и CI/CD (например, smoke-теста
 * после деплоя). Не требует подключения к БД, чтобы оставаться быстрым.
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
}
