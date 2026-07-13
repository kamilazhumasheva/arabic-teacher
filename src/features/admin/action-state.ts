/**
 * Типы и начальные состояния вынесены из actions.ts: файл с директивой
 * 'use server' может экспортировать только async-функции — экспорт
 * обычных объектов (initialUploadState и т.п.) из такого файла ломает
 * сборку ("A 'use server' file can only export async functions, found
 * object").
 */

export interface UploadTextbookState {
  error: string | null;
  success?: string | null;
}

export const initialUploadState: UploadTextbookState = { error: null };

export interface GenerateLessonState {
  error: string | null;
  success?: string | null;
}

export const initialGenerateLessonState: GenerateLessonState = { error: null };

export interface PublishLessonState {
  error: string | null;
  success?: string | null;
}

export const initialPublishLessonState: PublishLessonState = { error: null };
