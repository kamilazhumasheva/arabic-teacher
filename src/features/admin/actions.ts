'use server';

import { revalidatePath } from 'next/cache';

import { createClient } from '@/shared/lib/supabase/server';
import {
  generateLessonFromTextbook,
  LessonGenerationError,
  TextbookUploadError,
  uploadAndProcessTextbook,
} from '@/server/services/textbook.service';

export interface UploadTextbookState {
  error: string | null;
  success?: string | null;
}

export const initialUploadState: UploadTextbookState = { error: null };

const UPLOAD_ERROR_MESSAGES: Record<string, string> = {
  invalid_file_type: 'Загрузите файл в формате PDF.',
  file_too_large: 'Файл слишком большой (максимум 20 МБ).',
};

export async function uploadTextbookAction(
  _prevState: UploadTextbookState,
  formData: FormData,
): Promise<UploadTextbookState> {
  // TODO: как и /admin в целом, это проверяет только наличие сессии, не
  // роль администратора — см. TODO в src/app/admin/layout.tsx.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Нужно войти в аккаунт.' };
  }

  const title = String(formData.get('title') ?? '').trim();
  const file = formData.get('file');

  if (!title) {
    return { error: 'Укажите название учебника.' };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Выберите PDF-файл.' };
  }

  try {
    await uploadAndProcessTextbook({ userId: user.id, title, file });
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

export interface GenerateLessonState {
  error: string | null;
  success?: string | null;
}

export const initialGenerateLessonState: GenerateLessonState = { error: null };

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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Нужно войти в аккаунт.' };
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
