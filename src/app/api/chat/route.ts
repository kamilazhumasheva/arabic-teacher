import { NextResponse } from 'next/server';

import { chatRequestSchema } from '@/features/chat/schemas';
import { createClient } from '@/shared/lib/supabase/server';
import { streamTutorReply } from '@/server/services/ai-tutor.service';

/**
 * Отдаёт ответ ИИ-преподавателя потоком обычного текста (без SSE-обёртки —
 * клиенту достаточно читать тело ответа через ReadableStream и дописывать
 * приходящие куски в последнее сообщение ассистента, см.
 * src/features/chat/components/chat-view.tsx).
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

  const stream = streamTutorReply(parsed.data.messages);

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
