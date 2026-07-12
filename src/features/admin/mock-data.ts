export const mockAdminStats = {
  totalUsers: 342,
  activeToday: 58,
  wordsInDb: 1240,
  lessonsPublished: 46,
};

export interface AdminUser {
  id: string;
  displayName: string;
  email: string;
  joinedAt: string;
  streak: number;
  role: 'user' | 'admin';
}

export const mockAdminUsers: AdminUser[] = [
  { id: 'u1', displayName: 'Камила', email: 'kamila@example.com', joinedAt: '2 июля 2026', streak: 6, role: 'admin' },
  { id: 'u2', displayName: 'Иван Петров', email: 'ivan.p@example.com', joinedAt: '28 июня 2026', streak: 3, role: 'user' },
  { id: 'u3', displayName: 'Amina K.', email: 'amina.k@example.com', joinedAt: '25 июня 2026', streak: 21, role: 'user' },
  { id: 'u4', displayName: 'Дмитрий С.', email: 'dmitry.s@example.com', joinedAt: '20 июня 2026', streak: 0, role: 'user' },
  { id: 'u5', displayName: 'Sara M.', email: 'sara.m@example.com', joinedAt: '18 июня 2026', streak: 9, role: 'user' },
];

export interface AdminContentItem {
  id: string;
  title: string;
  type: 'course' | 'lesson' | 'grammar-topic';
  status: 'published' | 'draft';
  updatedAt: string;
}

export const contentTypeLabels: Record<AdminContentItem['type'], string> = {
  course: 'Курс',
  lesson: 'Урок',
  'grammar-topic': 'Тема грамматики',
};

export const mockAdminContent: AdminContentItem[] = [
  { id: 'c1', title: 'Арабский с нуля', type: 'course', status: 'published', updatedAt: '5 июля 2026' },
  { id: 'c2', title: 'Приветствия и знакомство', type: 'lesson', status: 'published', updatedAt: '5 июля 2026' },
  { id: 'c3', title: 'Определённый артикль «الـ»', type: 'grammar-topic', status: 'published', updatedAt: '3 июля 2026' },
  { id: 'c4', title: 'В аэропорту', type: 'lesson', status: 'draft', updatedAt: '1 июля 2026' },
  { id: 'c5', title: 'Прошедшее время глагола', type: 'grammar-topic', status: 'draft', updatedAt: '29 июня 2026' },
];
