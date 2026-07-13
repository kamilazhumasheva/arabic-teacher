import { prisma } from '@/shared/lib/prisma/client';

export function listSurahs() {
  return prisma.surah.findMany({ orderBy: { number: 'asc' } });
}
