import type { Metadata } from 'next';

import { RegisterForm } from '@/features/auth/components/register-form';

export const metadata: Metadata = { title: 'Регистрация' };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-6 text-center text-xl font-semibold text-slate-900">
        Регистрация
      </h1>
      <RegisterForm />
    </>
  );
}
