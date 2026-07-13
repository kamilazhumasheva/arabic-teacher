import { prisma } from '@/shared/lib/prisma/client';

export function listLessonsForSelection(userId: string) {
  return prisma.lesson.findMany({
    orderBy: [
      { module: { course: { orderIndex: 'asc' } } },
      { module: { orderIndex: 'asc' } },
      { orderIndex: 'asc' },
    ],
    include: {
      module: { include: { course: true } },
      progress: { where: { userId } },
    },
  });
}

export function countLessons() {
  return prisma.lesson.count();
}

export function markLessonComplete(userId: string, lessonId: string) {
  return prisma.userProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, completedAt: new Date() },
    update: { completedAt: new Date() },
  });
}
