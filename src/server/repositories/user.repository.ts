import { prisma } from '@/shared/lib/prisma/client';

export function getUserById(userId: string) {
  return prisma.user.findUnique({ where: { id: userId } });
}

export function listUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: { streak: true },
  });
}

export function countUsers() {
  return prisma.user.count();
}
