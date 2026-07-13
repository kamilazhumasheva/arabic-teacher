import { prisma } from '@/shared/lib/prisma/client';

export function listExercises() {
  return prisma.writingExercise.findMany({ orderBy: { createdAt: 'asc' } });
}
