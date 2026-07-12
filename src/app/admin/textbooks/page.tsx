import type { Metadata } from 'next';

import { GeneratedLessonsList } from '@/features/admin/components/generated-lessons-list';
import { TextbookList } from '@/features/admin/components/textbook-list';
import { TextbookUploadForm } from '@/features/admin/components/textbook-upload-form';
import {
  listGeneratedLessons,
  listTextbooks,
} from '@/server/repositories/textbook.repository';

export const metadata: Metadata = { title: 'Админ-панель · Учебники' };

export default async function AdminTextbooksPage() {
  const [textbooks, generatedLessons] = await Promise.all([
    listTextbooks(),
    listGeneratedLessons(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <TextbookUploadForm />
      <TextbookList textbooks={textbooks} />
      <GeneratedLessonsList lessons={generatedLessons} />
    </div>
  );
}
