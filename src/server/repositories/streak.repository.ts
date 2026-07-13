import { prisma } from '@/shared/lib/prisma/client';

export function getStreak(userId: string) {
  return prisma.userStreak.findUnique({ where: { userId } });
}

export function upsertStreak(
  userId: string,
  data: { currentStreak: number; longestStreak: number; lastActiveDate: Date },
) {
  return prisma.userStreak.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
}

export function countActiveOn(date: Date) {
  return prisma.userStreak.count({ where: { lastActiveDate: date } });
}
