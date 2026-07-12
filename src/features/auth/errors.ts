/**
 * Supabase Auth возвращает сообщения об ошибках на английском.
 * Здесь — перевод самых частых из них в понятный пользователю текст.
 * Полный список сообщений: https://supabase.com/docs/guides/auth/debugging/error-codes
 */
const MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'Неверный email или пароль.',
  'User already registered': 'Пользователь с таким email уже зарегистрирован.',
  'Email not confirmed':
    'Подтвердите email по ссылке из письма, прежде чем входить.',
  'Password should be at least 6 characters':
    'Пароль должен быть не короче 6 символов.',
  'Email rate limit exceeded':
    'Слишком много попыток. Подождите немного и попробуйте снова.',
};

export function translateAuthError(message: string): string {
  return MESSAGES[message] ?? 'Что-то пошло не так. Попробуйте ещё раз.';
}
