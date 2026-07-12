import { getAnthropicClient } from '@/shared/lib/anthropic/client';
import { env } from '@/shared/config/env';
import { TUTOR_SYSTEM_PROMPT } from '@/features/chat/system-prompt';

export interface TutorMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Ограничиваем историю, которую отправляем в API — контролирует и
// стоимость запроса, и задержку ответа. Далёкий контекст беседы для
// урока языка обычно не критичен.
const MAX_HISTORY_MESSAGES = 20;
const MAX_OUTPUT_TOKENS = 1024;

/**
 * Возвращает поток текста ответа ИИ-преподавателя. Ошибки (например,
 * отсутствующий ключ или сбой сети) не выбрасываются наружу — вместо
 * этого в поток попадает понятное пользователю сообщение, чтобы чат не
 * падал с необработанным исключением на середине ответа.
 */
export function streamTutorReply(messages: TutorMessage[]): ReadableStream<Uint8Array> {
  const trimmed = messages.slice(-MAX_HISTORY_MESSAGES);
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const anthropic = getAnthropicClient();

        const stream = anthropic.messages.stream({
          model: env.ANTHROPIC_MODEL,
          max_tokens: MAX_OUTPUT_TOKENS,
          system: TUTOR_SYSTEM_PROMPT,
          messages: trimmed.map((m) => ({ role: m.role, content: m.content })),
        });

        stream.on('text', (textDelta) => {
          controller.enqueue(encoder.encode(textDelta));
        });

        await stream.finalMessage();
        controller.close();
      } catch (error) {
        console.error('AI tutor stream error:', error);
        const message =
          error instanceof Error && error.message.includes('ANTHROPIC_API_KEY')
            ? 'ИИ-преподаватель ещё не настроен: не задан ANTHROPIC_API_KEY на сервере.'
            : 'Не удалось получить ответ от ИИ-преподавателя. Попробуйте ещё раз через минуту.';
        controller.enqueue(encoder.encode(message));
        controller.close();
      }
    },
  });
}
