import { NextResponse } from 'next/server';

import { chatRequestSchema } from '@/features/chat/schemas';
import { createClient } from '@/shared/lib/supabase/server';
import { RateLimitError, sendTutorMessage } from '@/server/services/ai-tutor.service';

/**
 * Отдаёт ответ ИИ-преподавателя потоком обычного текста (без SSE-обёртки —
 * клиенту достаточно читать тело ответа через ReadableStream и дописывать
 * приходящие куски в последнее сообщение ассистента, см.
 * src/features/chat/components/chat-view.tsx). История беседы читается и
 * пишется на сервере (см. ai-tutor.service.ts) — клиент присылает только
 * новое сообщение.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_request', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  let stream: ReadableStream<Uint8Array>;
  try {
    stream = await sendTutorMessage(user.id, parsed.data.content);
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
    }
    throw error;
  }

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
