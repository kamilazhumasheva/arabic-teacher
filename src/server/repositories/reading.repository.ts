import { prisma } from '@/shared/lib/prisma/client';

export function listPassages() {
  return prisma.readingPassage.findMany({
    orderBy: [{ level: 'asc' }, { createdAt: 'asc' }],
  });
}
