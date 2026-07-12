import { z } from 'zod';

/**
 * Единая точка проверки переменных окружения.
 * Приложение падает при старте с понятной ошибкой, если чего-то не хватает,
 * вместо непонятного runtime-сбоя где-то в глубине кода.
 */
const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  DATABASE_URL: z.string().min(1).optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  // Не .min(1) — приложение должно запускаться и без ключа (например, в CI
  // для сборки других страниц); ошибка появится только при обращении к
  // ИИ-чату, см. src/shared/lib/anthropic/client.ts.
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-sonnet-5'),
});

function loadEnv() {
  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    DATABASE_URL: process.env.DATABASE_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NODE_ENV: process.env.NODE_ENV,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    ANTHROPIC_MODEL: process.env.ANTHROPIC_MODEL,
  });

  if (!parsed.success) {
    console.error(
      '❌ Некорректные переменные окружения:',
      parsed.error.flatten().fieldErrors,
    );
    throw new Error('Проверьте .env.local — он должен соответствовать .env.example');
  }

  return parsed.data;
}

export const env = loadEnv();
