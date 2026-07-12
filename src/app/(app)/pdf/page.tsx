import type { Metadata } from 'next';

import { PdfLibrary } from '@/features/pdf/components/pdf-library';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Материалы' };

export default function PdfPage() {
  return (
    <div>
      <PageHeader title="Материалы" subtitle="PDF-пособия для печати и офлайн-занятий" />
      <PdfLibrary />
    </div>
  );
}
