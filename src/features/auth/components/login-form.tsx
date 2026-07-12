'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button } from '@/shared/ui/button';
import { FormMessage } from '@/shared/ui/form-message';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

import { initialAuthState, signInAction } from '../actions';
import { GoogleSignInButton, OrDivider } from './oauth-buttons';

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialAuthState,
  );

  return (
    <div className="flex flex-col gap-4">
      <GoogleSignInButton />
      <OrDivider />

      <form action={formAction} className="flex flex-col gap-4">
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
            autoComplete="current-password"
            required
          />
        </div>

        <FormMessage type="error">{state.error}</FormMessage>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Входим…' : 'Войти'}
        </Button>

        <p className="text-center text-sm text-slate-500">
          Нет аккаунта?{' '}
          <Link href="/register" className="font-medium text-brand-600 hover:underline">
            Зарегистрироваться
          </Link>
        </p>
      </form>
    </div>
  );
}
