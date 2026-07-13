'use server';

import { redirect } from 'next/navigation';

import { env } from '@/shared/config/env';
import { createClient } from '@/shared/lib/supabase/server';

import type { AuthActionState } from './action-state';
import { translateAuthError } from './errors';
import { signInSchema, signUpSchema } from './schemas';

const NETWORK_ERROR_MESSAGE =
  'Не удалось связаться с сервером. Проверьте соединение и попробуйте ещё раз.';

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Проверьте введённые данные.' };
  }

  const supabase = await createClient();

  // signInWithPassword может не вернуть {error}, а бросить исключение
  // (например, при кратковременном сетевом сбое) — без перехвата это
  // роняет всю страницу через error.tsx вместо понятной ошибки в форме.
  let result: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>;
  try {
    result = await supabase.auth.signInWithPassword(parsed.data);
  } catch (err) {
    console.error('Sign in request failed:', err);
    return { error: NETWORK_ERROR_MESSAGE };
  }

  if (result.error) {
    return { error: translateAuthError(result.error.message) };
  }

  redirect('/dashboard');
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    displayName: formData.get('displayName'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Проверьте введённые данные.' };
  }

  const supabase = await createClient();

  let result: Awaited<ReturnType<typeof supabase.auth.signUp>>;
  try {
    result = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { display_name: parsed.data.displayName },
        emailRedirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    });
  } catch (err) {
    console.error('Sign up request failed:', err);
    return { error: NETWORK_ERROR_MESSAGE };
  }

  if (result.error) {
    return { error: translateAuthError(result.error.message) };
  }

  return {
    error: null,
    success: 'Проверьте почту — мы отправили ссылку для подтверждения регистрации.',
  };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

export async function signInWithGoogleAction(_formData: FormData) {
  const supabase = await createClient();

  let result: Awaited<ReturnType<typeof supabase.auth.signInWithOAuth>>;
  try {
    result = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    });
  } catch (err) {
    console.error('Google sign in request failed:', err);
    redirect('/login?error=oauth_failed');
  }

  if (result.error || !result.data?.url) {
    redirect('/login?error=oauth_failed');
  }

  // На сервере supabase-js не может сам сделать window.location редирект
  // (нет window) — возвращает URL провайдера, и мы редиректим вручную.
  redirect(result.data.url);
}
