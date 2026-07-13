import { prisma } from '@/shared/lib/prisma/client';

export function listTopics() {
  return prisma.grammarTopic.findMany({
    orderBy: [{ level: 'asc' }, { createdAt: 'asc' }],
  });
}
