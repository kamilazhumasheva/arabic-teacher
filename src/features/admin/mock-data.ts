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
  {
    id: 'c1',
    title: 'Арабский с нуля',
    type: 'course',
    status: 'published',
    updatedAt: '5 июля 2026',
  },
  {
    id: 'c2',
    title: 'Приветствия и знакомство',
    type: 'lesson',
    status: 'published',
    updatedAt: '5 июля 2026',
  },
  {
    id: 'c3',
    title: 'Определённый артикль «الـ»',
    type: 'grammar-topic',
    status: 'published',
    updatedAt: '3 июля 2026',
  },
  {
    id: 'c4',
    title: 'В аэропорту',
    type: 'lesson',
    status: 'draft',
    updatedAt: '1 июля 2026',
  },
  {
    id: 'c5',
    title: 'Прошедшее время глагола',
    type: 'grammar-topic',
    status: 'draft',
    updatedAt: '29 июня 2026',
  },
];
