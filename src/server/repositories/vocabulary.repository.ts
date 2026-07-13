import type { CourseLevel } from '@prisma/client';

import { prisma } from '@/shared/lib/prisma/client';

export function listWords() {
  return prisma.vocabularyWord.findMany({ orderBy: { createdAt: 'asc' } });
}

export function countWords() {
  return prisma.vocabularyWord.count();
}

export function findWordByArabic(arabic: string) {
  return prisma.vocabularyWord.findFirst({ where: { arabic } });
}

export function createWord(data: {
  arabic: string;
  transliteration: string;
  translationRu: string;
  level: CourseLevel;
}) {
  return prisma.vocabularyWord.create({ data });
}
