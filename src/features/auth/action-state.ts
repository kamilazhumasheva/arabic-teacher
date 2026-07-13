/**
 * Тип и начальное состояние вынесены из actions.ts: файл с директивой
 * 'use server' может экспортировать только async-функции — экспорт
 * обычного объекта (initialAuthState) из такого файла ломает сборку
 * ("A 'use server' file can only export async functions, found object").
 */
export interface AuthActionState {
  error: string | null;
  success?: string | null;
}

export const initialAuthState: AuthActionState = { error: null };
