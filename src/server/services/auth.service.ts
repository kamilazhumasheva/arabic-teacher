import * as userRepository from '@/server/repositories/user.repository';

/**
 * Роль читается из public.users (Prisma), а не из Supabase Auth metadata —
 * это единственный источник правды по доменным данным пользователя в
 * проекте (см. docs/ARCHITECTURE.md). Из-за этого проверка не может жить
 * в src/middleware.ts: Prisma требует Node.js runtime, а middleware в
 * Next.js по умолчанию выполняется на Edge. Поэтому middleware защищает
 * /admin только по наличию сессии, а проверку роли делает
 * src/app/admin/layout.tsx (обычный Server Component, Node.js runtime).
 */
export async function isAdmin(userId: string): Promise<boolean> {
  const user = await userRepository.getUserById(userId);
  return user?.role === 'ADMIN';
}
