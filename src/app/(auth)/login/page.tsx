import type { Metadata } from 'next';

import { LoginForm } from '@/features/auth/components/login-form';

export const metadata: Metadata = { title: 'Вход' };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-6 text-center text-xl font-semibold text-slate-900">
        Вход
      </h1>
      <LoginForm />
    </>
  );
}
