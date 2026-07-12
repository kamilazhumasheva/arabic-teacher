import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Пароль должен быть не короче 6 символов'),
});

export const signUpSchema = z
  .object({
    displayName: z
      .string()
      .min(2, 'Имя должно быть не короче 2 символов')
      .max(50, 'Имя должно быть не длиннее 50 символов'),
    email: z.string().email('Введите корректный email'),
    password: z.string().min(6, 'Пароль должен быть не короче 6 символов'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Пароли не совпадают',
    path: ['confirmPassword'],
  });

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
