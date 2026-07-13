import type { ChatRole } from '@prisma/client';

import { prisma } from '@/shared/lib/prisma/client';

export function listRecentMessages(userId: string, limit: number) {
  return prisma.chatMessage.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export function createMessage(data: { userId: string; role: ChatRole; content: string }) {
  return prisma.chatMessage.create({ data });
}

export function countMessagesSince(userId: string, role: ChatRole, since: Date) {
  return prisma.chatMessage.count({
    where: { userId, role, createdAt: { gte: since } },
  });
}
