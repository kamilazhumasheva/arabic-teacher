import { getAnthropicClient } from '@/shared/lib/anthropic/client';
import { env } from '@/shared/config/env';
import { TUTOR_SYSTEM_PROMPT } from '@/features/chat/system-prompt';
import * as chatRepository from '@/server/repositories/chat.repository';

export interface TutorMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface DisplayChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

// Ограничиваем историю, которую отправляем в API — контролирует и
// стоимость запроса, и задержку ответа. Далёкий контекст беседы для
// урока языка обычно не критичен. Та же граница используется для
// первоначальной загрузки истории на экране чата.
const MAX_HISTORY_MESSAGES = 20;
const MAX_OUTPUT_TOKENS = 1024;

// Простой rate limit по пользователю: не больше N собственных сообщений
// за скользящее окно. Считаем по уже персистентным ChatMessage — не
// нужен отдельный стор (Redis и т.п.), а для соло-проекта с несколькими
// пользователями точность "скользящего окна по факту записи" достаточна.
const RATE_LIMIT_MAX_MESSAGES = 20;
const RATE_LIMIT_WINDOW_MINUTES = 10;

export class RateLimitError extends Error {}

async function assertNotRateLimited(userId: string): Promise<void> {
  const since = new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000);
  const count = await chatRepository.countMessagesSince(userId, 'USER', since);
  if (count >= RATE_LIMIT_MAX_MESSAGES) {
    throw new RateLimitError('rate_limited');
  }
}

/**
 * История для первого рендера экрана чата — последние сообщения этого
 * пользователя в хронологическом порядке (репозиторий отдаёт по убыванию
 * даты, здесь разворачиваем).
 */
export async function getChatHistoryForDisplay(
  userId: string,
): Promise<DisplayChatMessage[]> {
  const messages = await chatRepository.listRecentMessages(userId, MAX_HISTORY_MESSAGES);
  return messages
    .slice()
    .reverse()
    .map((m): DisplayChatMessage => ({
      id: m.id,
      role: m.role === 'USER' ? 'user' : 'assistant',
      text: m.content,
    }));
}

/**
 * Сохраняет сообщение пользователя, проверяет rate limit, обращается к
 * Claude с недавней историей из БД и возвращает поток текста ответа.
 * Полный текст ответа сохраняется в БД по завершении стрима. Ошибки
 * самого стрима (например, отсутствующий ключ) не выбрасываются наружу —
 * вместо этого в поток попадает понятное пользователю сообщение, чтобы
 * чат не падал с необработанным исключением на середине ответа.
 */
export async function sendTutorMessage(
  userId: string,
  content: string,
): Promise<ReadableStream<Uint8Array>> {
  await assertNotRateLimited(userId);

  const history = await getChatHistoryForDisplay(userId);
  await chatRepository.createMessage({ userId, role: 'USER', content });

  const trimmed: TutorMessage[] = [
    ...history.map((m): TutorMessage => ({ role: m.role, content: m.text })),
    { role: 'user' as const, content },
  ].slice(-MAX_HISTORY_MESSAGES);

  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let fullReply = '';
      try {
        const anthropic = getAnthropicClient();

        const stream = anthropic.messages.stream({
          model: env.ANTHROPIC_MODEL,
          max_tokens: MAX_OUTPUT_TOKENS,
          system: TUTOR_SYSTEM_PROMPT,
          messages: trimmed.map((m) => ({ role: m.role, content: m.content })),
        });

        stream.on('text', (textDelta) => {
          fullReply += textDelta;
          controller.enqueue(encoder.encode(textDelta));
        });

        await stream.finalMessage();
      } catch (error) {
        console.error('AI tutor stream error:', error);
        // Если часть ответа уже успела уйти в поток, не затираем её
        // сообщением об ошибке — просто оставляем то, что есть.
        if (!fullReply) {
          fullReply =
            error instanceof Error && error.message.includes('ANTHROPIC_API_KEY')
              ? 'ИИ-преподаватель ещё не настроен: не задан ANTHROPIC_API_KEY на сервере.'
              : 'Не удалось получить ответ от ИИ-преподавателя. Попробуйте ещё раз через минуту.';
          controller.enqueue(encoder.encode(fullReply));
        }
      } finally {
        if (fullReply) {
          await chatRepository.createMessage({
            userId,
            role: 'ASSISTANT',
            content: fullReply,
          });
        }
        controller.close();
      }
    },
  });
}
