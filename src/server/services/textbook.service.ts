import { randomUUID } from 'crypto';

import pdfParse from 'pdf-parse';

import { env } from '@/shared/config/env';
import { getAnthropicClient } from '@/shared/lib/anthropic/client';
import { getSupabaseAdminClient } from '@/shared/lib/supabase/admin';
import { generatedLessonContentSchema } from '@/features/admin/schemas';
import { LESSON_GENERATION_SYSTEM_PROMPT } from '@/features/admin/generation-prompt';
import * as textbookRepository from '@/server/repositories/textbook.repository';

const TEXTBOOK_BUCKET = 'textbooks';
const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 МБ
// Ограничивает, сколько текста учебника уходит в один вызов API —
// контролирует стоимость/задержку. Учебник целиком не помещается в один
// урок в любом случае; чанкинг всей книги на несколько уроков — за
// рамками этой версии, см. docs/TEXTBOOKS.md.
const MAX_SOURCE_CHARS_FOR_GENERATION = 12000;

export class TextbookUploadError extends Error {}

/**
 * Загружает PDF в приватный Storage-бакет и пытается извлечь текстовый
 * слой. Если извлечение не удалось (например, скан без текста), запись
 * всё равно остаётся — со статусом FAILED и понятной причиной — вместо
 * того чтобы откатывать уже загруженный файл.
 */
export async function uploadAndProcessTextbook({
  userId,
  title,
  file,
}: {
  userId: string;
  title: string;
  file: File;
}): Promise<string> {
  if (file.type !== 'application/pdf') {
    throw new TextbookUploadError('invalid_file_type');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new TextbookUploadError('file_too_large');
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const storagePath = `${userId}/${Date.now()}-${randomUUID().slice(0, 8)}-${file.name}`;

  const supabaseAdmin = getSupabaseAdminClient();
  const { error: uploadError } = await supabaseAdmin.storage
    .from(TEXTBOOK_BUCKET)
    .upload(storagePath, buffer, { contentType: 'application/pdf' });

  if (uploadError) {
    throw new TextbookUploadError(`storage_upload_failed: ${uploadError.message}`);
  }

  const textbook = await textbookRepository.createTextbook({
    title,
    fileName: file.name,
    storagePath,
    uploadedById: userId,
  });

  try {
    const parsed = await pdfParse(buffer);
    const text = parsed.text.trim();

    if (!text) {
      await textbookRepository.markTextbookFailed(
        textbook.id,
        'В PDF не найден текстовый слой. Похоже, это скан страниц (изображения) — такие файлы пока не поддерживаются.',
      );
    } else {
      await textbookRepository.markTextbookReady(textbook.id, {
        extractedText: text,
        pageCount: parsed.numpages,
      });
    }
  } catch (error) {
    console.error('PDF text extraction failed:', error);
    await textbookRepository.markTextbookFailed(
      textbook.id,
      'Не удалось прочитать файл как PDF. Проверьте, что это не повреждённый файл.',
    );
  }

  return textbook.id;
}

export class LessonGenerationError extends Error {}

/**
 * Строит черновик урока из уже извлечённого текста учебника через Claude.
 * Результат сохраняется как GeneratedLesson со статусом DRAFT — публикация
 * в реальные Course/Module/Lesson/VocabularyWord это отдельный шаг ревью
 * (пока не реализован, см. docs/TEXTBOOKS.md).
 */
export async function generateLessonFromTextbook(textbookId: string) {
  const textbook = await textbookRepository.getTextbookById(textbookId);

  if (!textbook) {
    throw new LessonGenerationError('textbook_not_found');
  }
  if (textbook.status !== 'READY' || !textbook.extractedText) {
    throw new LessonGenerationError('textbook_not_ready');
  }

  const sourceExcerpt = textbook.extractedText.slice(0, MAX_SOURCE_CHARS_FOR_GENERATION);
  const anthropic = getAnthropicClient();

  const response = await anthropic.messages.create({
    model: env.ANTHROPIC_MODEL,
    max_tokens: 2048,
    system: LESSON_GENERATION_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Текст учебника (фрагмент):\n\n${sourceExcerpt}`,
      },
    ],
  });

  const rawText = response.content
    .filter((block) => block.type === 'text')
    .map((block) => ('text' in block ? block.text : ''))
    .join('\n');

  const cleaned = rawText.replace(/```json|```/g, '').trim();

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch (error) {
    console.error('Lesson generation: model did not return valid JSON:', rawText);
    throw new LessonGenerationError('invalid_json_response');
  }

  const result = generatedLessonContentSchema.safeParse(parsedJson);
  if (!result.success) {
    console.error('Lesson generation: JSON failed schema validation:', result.error);
    throw new LessonGenerationError('invalid_content_shape');
  }

  return textbookRepository.createGeneratedLesson({
    textbookId,
    title: result.data.title,
    content: result.data,
  });
}
