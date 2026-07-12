'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button } from '@/shared/ui/button';
import { FormMessage } from '@/shared/ui/form-message';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

import { initialAuthState, signUpAction } from '../actions';
import { GoogleSignInButton, OrDivider } from './oauth-buttons';

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    initialAuthState,
  );

  if (state.success) {
    return <FormMessage type="success">{state.success}</FormMessage>;
  }

  return (
    <div className="flex flex-col gap-4">
      <GoogleSignInButton />
      <OrDivider />

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="displayName">Имя</Label>
          <Input
            id="displayName"
            name="displayName"
            type="text"
            autoComplete="name"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Пароль</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirmPassword">Повторите пароль</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>

        <FormMessage type="error">{state.error}</FormMessage>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
        </Button>

        <p className="text-center text-sm text-slate-500">
          Уже есть аккаунт?{' '}
          <Link href="/login" className="font-medium text-brand-600 hover:underline">
            Войти
          </Link>
        </p>
      </form>
    </div>
  );
}
