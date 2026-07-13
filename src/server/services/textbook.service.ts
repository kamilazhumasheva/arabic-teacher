import { randomUUID } from 'crypto';

import { CourseLevel, LessonType } from '@prisma/client';
import pdfParse from 'pdf-parse';

import { env } from '@/shared/config/env';
import { getAnthropicClient } from '@/shared/lib/anthropic/client';
import { getSupabaseAdminClient } from '@/shared/lib/supabase/admin';
import {
  generatedLessonContentSchema,
  type GeneratedLessonContent,
} from '@/features/admin/schemas';
import { LESSON_GENERATION_SYSTEM_PROMPT } from '@/features/admin/generation-prompt';
import * as courseRepository from '@/server/repositories/course.repository';
import * as textbookRepository from '@/server/repositories/textbook.repository';
import * as vocabularyRepository from '@/server/repositories/vocabulary.repository';

const TEXTBOOK_BUCKET = 'textbooks';
// Все опубликованные из учебников уроки собираются в один общий курс —
// выбор конкретного курса/уровня для черновика читателем пока не
// реализован (за рамками этой версии, см. docs/TEXTBOOKS.md).
const GENERATED_COURSE_SLUG = 'from-textbooks';
const GENERATED_COURSE_TITLE = 'Материалы из учебников';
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
 * в реальные Course/Module/Lesson/VocabularyWord это отдельный шаг ревью,
 * см. `publishGeneratedLesson` ниже.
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
  } catch {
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

export class PublishLessonError extends Error {}

function slugify(input: string, fallbackSuffix: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base ? `${base}-${fallbackSuffix}` : `lesson-${fallbackSuffix}`;
}

async function ensureGeneratedContentCourse() {
  const existing = await courseRepository.findCourseBySlug(GENERATED_COURSE_SLUG);
  if (existing) return existing;

  return courseRepository.createCourse({
    slug: GENERATED_COURSE_SLUG,
    title: GENERATED_COURSE_TITLE,
    description: 'Уроки, собранные ИИ из загруженных учебников.',
    level: CourseLevel.BEGINNER,
  });
}

/**
 * Превращает черновик GeneratedLesson в реальный контент: модуль на
 * учебник внутри общего курса "Материалы из учебников", урок со словарём
 * черновика, и сами слова (переиспользуются, если уже есть в базе по
 * точному совпадению написания). См. "Известные ограничения" в
 * docs/TEXTBOOKS.md — grammarNotes/exercises пока некуда сохранить,
 * так как модель Lesson не хранит произвольный контент.
 */
export async function publishGeneratedLesson(generatedLessonId: string) {
  const generatedLesson =
    await textbookRepository.getGeneratedLessonById(generatedLessonId);
  if (!generatedLesson) {
    throw new PublishLessonError('lesson_not_found');
  }
  if (generatedLesson.status !== 'DRAFT') {
    throw new PublishLessonError('already_published');
  }

  const parsed = generatedLessonContentSchema.safeParse(generatedLesson.content);
  if (!parsed.success) {
    throw new PublishLessonError('invalid_content');
  }
  const content: GeneratedLessonContent = parsed.data;

  const course = await ensureGeneratedContentCourse();

  const moduleSlug = slugify(
    generatedLesson.textbook.title,
    generatedLesson.textbookId.slice(0, 8),
  );
  let courseModule = await courseRepository.findModuleBySlug(course.id, moduleSlug);
  if (!courseModule) {
    const orderIndex = await courseRepository.countModules(course.id);
    courseModule = await courseRepository.createModule({
      courseId: course.id,
      slug: moduleSlug,
      title: generatedLesson.textbook.title,
      orderIndex,
    });
  }

  const lessonSlug = slugify(content.title, generatedLesson.id.slice(0, 8));
  const lesson = await courseRepository.createLesson({
    moduleId: courseModule.id,
    slug: lessonSlug,
    title: content.title,
    type: LessonType.VOCABULARY,
    orderIndex: 0,
  });

  let createdWords = 0;
  for (const item of content.vocabulary) {
    const existingWord = await vocabularyRepository.findWordByArabic(item.arabic);
    if (!existingWord) {
      await vocabularyRepository.createWord({
        arabic: item.arabic,
        transliteration: item.transliteration,
        translationRu: item.translationRu,
        level: course.level,
      });
      createdWords += 1;
    }
  }

  await textbookRepository.markGeneratedLessonPublished(generatedLessonId);

  return { lessonId: lesson.id, wordsCreated: createdWords };
}
