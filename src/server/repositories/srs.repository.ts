import { prisma } from '@/shared/lib/prisma/client';

export function listReviewsByUser(userId: string) {
  return prisma.srsReview.findMany({ where: { userId } });
}

export function listDueReviews(userId: string, before: Date) {
  return prisma.srsReview.findMany({
    where: { userId, nextReviewDate: { lte: before } },
    include: { word: true },
    orderBy: { nextReviewDate: 'asc' },
  });
}

export function getReview(userId: string, wordId: string) {
  return prisma.srsReview.findUnique({
    where: { userId_wordId: { userId, wordId } },
  });
}

export function upsertReview(
  userId: string,
  wordId: string,
  data: {
    easeFactor: number;
    intervalDays: number;
    repetitions: number;
    nextReviewDate: Date;
  },
) {
  return prisma.srsReview.upsert({
    where: { userId_wordId: { userId, wordId } },
    create: { userId, wordId, ...data },
    update: data,
  });
}
