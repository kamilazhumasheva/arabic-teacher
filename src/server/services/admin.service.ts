import type { Role } from '@prisma/client';

import * as lessonRepository from '@/server/repositories/lesson.repository';
import * as streakRepository from '@/server/repositories/streak.repository';
import * as userRepository from '@/server/repositories/user.repository';
import * as vocabularyRepository from '@/server/repositories/vocabulary.repository';
import { startOfDay } from '@/server/services/streak.service';

export interface AdminStats {
  totalUsers: number;
  activeToday: number;
  wordsInDb: number;
  lessonsPublished: number;
}

export async function getAdminStats(): Promise<AdminStats> {
  const [totalUsers, activeToday, wordsInDb, lessonsPublished] = await Promise.all([
    userRepository.countUsers(),
    streakRepository.countActiveOn(startOfDay(new Date())),
    vocabularyRepository.countWords(),
    lessonRepository.countLessons(),
  ]);

  return { totalUsers, activeToday, wordsInDb, lessonsPublished };
}

export interface AdminUserView {
  id: string;
  displayName: string;
  email: string;
  joinedAt: Date;
  streak: number;
  role: Role;
}

export async function getAdminUsers(): Promise<AdminUserView[]> {
  const users = await userRepository.listUsers();

  return users.map((user) => ({
    id: user.id,
    displayName: user.displayName || user.email,
    email: user.email,
    joinedAt: user.createdAt,
    streak: user.streak?.currentStreak ?? 0,
    role: user.role,
  }));
}
