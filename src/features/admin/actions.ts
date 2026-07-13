'use server';

import { revalidatePath } from 'next/cache';

import { isAdmin } from '@/server/services/auth.service';
import { createClient } from '@/shared/lib/supabase/server';
import {
  generateLessonFromTextbook,
  LessonGenerationError,
  publishGeneratedLesson,
  PublishLessonError,
  TextbookUploadError,
  uploadAndProcessTextbook,
} from '@/server/services/textbook.service';

import type {
  GenerateLessonState,
  PublishLessonState,
  UploadTextbookState,
} from './action-state';

/**
 * Server Actions вызываются как отдельные эндпоинты, а не только со
 * страниц под /admin — рендер-гейт в src/app/admin/layout.tsx не
 * защищает от прямого вызова экшена, поэтому каждый admin-экшен здесь
 * проверяет роль самостоятельно.
 */
async function requireAdminUser(): Promise<
  { userId: string; error: null } | { userId: null; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { userId: null, error: 'Нужно войти в аккаунт.' };
  }
  if (!(await isAdmin(user.id))) {
    return { userId: null, error: 'Недостаточно прав.' };
  }
  return { userId: user.id, error: null };
}

const UPLOAD_ERROR_MESSAGES: Record<string, string> = {
  invalid_file_type: 'Загрузите файл в формате PDF.',
  file_too_large: 'Файл слишком большой (максимум 20 МБ).',
};

export async function uploadTextbookAction(
  _prevState: UploadTextbookState,
  formData: FormData,
): Promise<UploadTextbookState> {
  const auth = await requireAdminUser();
  if (!auth.userId) {
    return { error: auth.error };
  }
  const userId = auth.userId;

  const title = String(formData.get('title') ?? '').trim();
  const file = formData.get('file');

  if (!title) {
    return { error: 'Укажите название учебника.' };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Выберите PDF-файл.' };
  }

  try {
    await uploadAndProcessTextbook({ userId, title, file });
  } catch (error) {
    console.error('Textbook upload failed:', error);
    const key = error instanceof TextbookUploadError ? error.message.split(':')[0] : null;
    return {
      error:
        (key && UPLOAD_ERROR_MESSAGES[key]) ??
        'Не удалось загрузить файл. Попробуйте ещё раз.',
    };
  }

  revalidatePath('/admin/textbooks');
  return {
    error: null,
    success: 'Учебник загружен, текст извлечён — можно генерировать урок.',
  };
}

const GENERATION_ERROR_MESSAGES: Record<string, string> = {
  textbook_not_found: 'Учебник не найден.',
  textbook_not_ready: 'Текст учебника ещё не готов или не был извлечён.',
  invalid_json_response: 'ИИ вернул ответ в неожиданном формате. Попробуйте ещё раз.',
  invalid_content_shape: 'ИИ вернул данные не той формы. Попробуйте ещё раз.',
};

export async function generateLessonAction(
  _prevState: GenerateLessonState,
  formData: FormData,
): Promise<GenerateLessonState> {
  const auth = await requireAdminUser();
  if (!auth.userId) {
    return { error: auth.error };
  }

  const textbookId = String(formData.get('textbookId') ?? '');
  if (!textbookId) {
    return { error: 'Не указан учебник.' };
  }

  try {
    await generateLessonFromTextbook(textbookId);
  } catch (error) {
    console.error('Lesson generation failed:', error);
    const key = error instanceof LessonGenerationError ? error.message : null;
    return {
      error:
        (key && GENERATION_ERROR_MESSAGES[key]) ??
        'Не удалось сгенерировать урок. Попробуйте ещё раз.',
    };
  }

  revalidatePath('/admin/textbooks');
  return { error: null, success: 'Черновик урока создан.' };
}

const PUBLISH_ERROR_MESSAGES: Record<string, string> = {
  lesson_not_found: 'Черновик не найден.',
  already_published: 'Этот урок уже опубликован.',
  invalid_content: 'Черновик повреждён и не может быть опубликован.',
};

export async function publishLessonAction(
  _prevState: PublishLessonState,
  formData: FormData,
): Promise<PublishLessonState> {
  const auth = await requireAdminUser();
  if (!auth.userId) {
    return { error: auth.error };
  }

  const generatedLessonId = String(formData.get('generatedLessonId') ?? '');
  if (!generatedLessonId) {
    return { error: 'Не указан черновик урока.' };
  }

  let result: { lessonId: string; wordsCreated: number };
  try {
    result = await publishGeneratedLesson(generatedLessonId);
  } catch (error) {
    console.error('Lesson publish failed:', error);
    const key = error instanceof PublishLessonError ? error.message : null;
    return {
      error:
        (key && PUBLISH_ERROR_MESSAGES[key]) ??
        'Не удалось опубликовать урок. Попробуйте ещё раз.',
    };
  }

  revalidatePath('/admin/textbooks');
  revalidatePath('/vocabulary');
  return {
    error: null,
    success: `Урок опубликован. Добавлено новых слов: ${result.wordsCreated}.`,
  };
}
