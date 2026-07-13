import type { CourseLevel, LessonType } from '@prisma/client';

import { prisma } from '@/shared/lib/prisma/client';

export function findCourseBySlug(slug: string) {
  return prisma.course.findUnique({ where: { slug } });
}

export function createCourse(data: {
  slug: string;
  title: string;
  description?: string;
  level: CourseLevel;
}) {
  return prisma.course.create({ data });
}

export function countModules(courseId: string) {
  return prisma.module.count({ where: { courseId } });
}

export function findModuleBySlug(courseId: string, slug: string) {
  return prisma.module.findUnique({ where: { courseId_slug: { courseId, slug } } });
}

export function createModule(data: {
  courseId: string;
  slug: string;
  title: string;
  orderIndex: number;
}) {
  return prisma.module.create({ data });
}

export function createLesson(data: {
  moduleId: string;
  slug: string;
  title: string;
  type: LessonType;
  orderIndex: number;
}) {
  return prisma.lesson.create({ data });
}
