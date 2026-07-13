import type { Prisma } from '@prisma/client';

import { prisma } from '@/shared/lib/prisma/client';

export function createTextbook(data: {
  title: string;
  fileName: string;
  storagePath: string;
  uploadedById: string;
}) {
  return prisma.textbook.create({
    data: { ...data, status: 'PROCESSING' },
  });
}

export function markTextbookReady(
  id: string,
  data: { extractedText: string; pageCount: number },
) {
  return prisma.textbook.update({
    where: { id },
    data: {
      status: 'READY',
      extractedText: data.extractedText,
      pageCount: data.pageCount,
      errorMessage: null,
    },
  });
}

export function markTextbookFailed(id: string, errorMessage: string) {
  return prisma.textbook.update({
    where: { id },
    data: { status: 'FAILED', errorMessage },
  });
}

export function getTextbookById(id: string) {
  return prisma.textbook.findUnique({ where: { id } });
}

export function listTextbooks() {
  return prisma.textbook.findMany({ orderBy: { createdAt: 'desc' } });
}

export function createGeneratedLesson(data: {
  textbookId: string;
  title: string;
  content: Prisma.InputJsonValue;
}) {
  return prisma.generatedLesson.create({
    data: { ...data, status: 'DRAFT' },
  });
}

export function listGeneratedLessons() {
  return prisma.generatedLesson.findMany({
    orderBy: { createdAt: 'desc' },
    include: { textbook: true },
  });
}

export function getGeneratedLessonById(id: string) {
  return prisma.generatedLesson.findUnique({
    where: { id },
    include: { textbook: true },
  });
}

export function markGeneratedLessonPublished(id: string) {
  return prisma.generatedLesson.update({
    where: { id },
    data: { status: 'PUBLISHED' },
  });
}
