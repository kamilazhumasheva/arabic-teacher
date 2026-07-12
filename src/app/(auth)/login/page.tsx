import type { Metadata } from 'next';

import { LoginForm } from '@/features/auth/components/login-form';
import { FormMessage } from '@/shared/ui/form-message';

export const metadata: Metadata = { title: 'Вход' };

const OAUTH_ERROR_MESSAGE = 'Не удалось войти через Google. Попробуйте ещё раз.';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const showOAuthError =
    params.error === 'oauth_failed' || params.error === 'callback_failed';

  return (
    <>
      <h1 className="mb-6 text-center text-xl font-semibold text-slate-900">
        Вход
      </h1>
      {showOAuthError ? (
        <div className="mb-4">
          <FormMessage type="error">{OAUTH_ERROR_MESSAGE}</FormMessage>
        </div>
      ) : null}
      <LoginForm />
    </>
  );
}
