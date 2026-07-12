import { describe, expect, it } from 'vitest';

import { signInSchema, signUpSchema } from '@/features/auth/schemas';

describe('signInSchema', () => {
  it('принимает корректные email и пароль', () => {
    const result = signInSchema.safeParse({
      email: 'user@example.com',
      password: 'secret123',
    });
    expect(result.success).toBe(true);
  });

  it('отклоняет некорректный email', () => {
    const result = signInSchema.safeParse({
      email: 'not-an-email',
      password: 'secret123',
    });
    expect(result.success).toBe(false);
  });

  it('отклоняет слишком короткий пароль', () => {
    const result = signInSchema.safeParse({
      email: 'user@example.com',
      password: '123',
    });
    expect(result.success).toBe(false);
  });
});

describe('signUpSchema', () => {
  const base = {
    displayName: 'Камила',
    email: 'user@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
  };

  it('принимает корректные данные регистрации', () => {
    expect(signUpSchema.safeParse(base).success).toBe(true);
  });

  it('отклоняет несовпадающие пароли', () => {
    const result = signUpSchema.safeParse({
      ...base,
      confirmPassword: 'different',
    });
    expect(result.success).toBe(false);
  });

  it('отклоняет слишком короткое имя', () => {
    const result = signUpSchema.safeParse({ ...base, displayName: 'A' });
    expect(result.success).toBe(false);
  });
});
