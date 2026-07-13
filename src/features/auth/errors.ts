/**
 * Supabase Auth возвращает сообщения об ошибках на английском.
 * Здесь — перевод самых частых из них в понятный пользователю текст.
 * Полный список сообщений: https://supabase.com/docs/guides/auth/debugging/error-codes
 */
const MESSAGES: Record<string, string> = {
  'invalid login credentials': 'Неверный email или пароль.',
  'user already registered': 'Пользователь с таким email уже зарегистрирован.',
  'email not confirmed': 'Подтвердите email по ссылке из письма, прежде чем входить.',
  'password should be at least 6 characters': 'Пароль должен быть не короче 6 символов.',
  'email rate limit exceeded':
    'Слишком много попыток отправки писем. Подождите немного (обычно до часа) и попробуйте снова.',
  'email address is invalid':
    'Такой email-адрес не принимается почтовым сервисом. Проверьте написание.',
  over_email_send_rate_limit:
    'Слишком много попыток отправки писем. Подождите немного (обычно до часа) и попробуйте снова.',
};

/**
 * Supabase возвращает msg/error_code в разном регистре и формате в
 * зависимости от версии API (например, "email rate limit exceeded" от
 * REST API против "Email rate limit exceeded" в старых версиях клиента)
 * — сравниваем без учёта регистра, чтобы не полагаться на точное
 * совпадение.
 */
export function translateAuthError(message: string): string {
  return MESSAGES[message.toLowerCase()] ?? 'Что-то пошло не так. Попробуйте ещё раз.';
}
