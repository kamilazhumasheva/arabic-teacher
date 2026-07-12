import Anthropic from '@anthropic-ai/sdk';

import { env } from '@/shared/config/env';

let cachedClient: Anthropic | null = null;

/**
 * Ленивая инициализация — если ANTHROPIC_API_KEY не задан, приложение
 * всё равно должно собираться и открывать любые страницы, кроме чата.
 * Ошибка возникает только в момент реального обращения к ИИ-чату, где
 * её можно показать пользователю понятным сообщением (см.
 * src/server/services/ai-tutor.service.ts).
 */
export function getAnthropicClient(): Anthropic {
  if (!env.ANTHROPIC_API_KEY) {
    throw new Error(
      'ANTHROPIC_API_KEY не задан. Добавьте его в .env.local (см. .env.example) и перезапустите сервер.',
    );
  }

  if (!cachedClient) {
    cachedClient = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }

  return cachedClient;
}
