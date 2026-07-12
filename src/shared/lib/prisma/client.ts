import { PrismaClient } from '@prisma/client';

// Стандартный паттерн для Next.js: без него hot-reload в dev создавал бы
// новый PrismaClient (и новый пул соединений) на каждое изменение файла.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
