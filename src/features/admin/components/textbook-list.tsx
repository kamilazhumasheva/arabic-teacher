import { FileText } from 'lucide-react';
import type { Textbook } from '@prisma/client';

import { Badge, type BadgeProps } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { GenerateLessonButton } from './generate-lesson-button';

const STATUS_LABELS: Record<Textbook['status'], string> = {
  PROCESSING: 'обрабатывается',
  READY: 'готов',
  FAILED: 'ошибка',
};

const STATUS_VARIANTS: Record<Textbook['status'], BadgeProps['variant']> = {
  PROCESSING: 'neutral',
  READY: 'default',
  FAILED: 'warning',
};

export function TextbookList({ textbooks }: { textbooks: Textbook[] }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">Загруженные учебники</p>
      <div className="flex flex-col gap-2">
        {textbooks.length === 0 ? (
          <Card className="py-6 text-center text-sm text-slate-400">
            Пока ничего не загружено
          </Card>
        ) : (
          textbooks.map((tb) => (
            <Card key={tb.id} className="flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-brand-50">
                  <FileText className="h-4 w-4 text-brand-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{tb.title}</p>
                  <p className="truncate text-xs text-slate-400">
                    {tb.fileName}
                    {tb.pageCount ? ` · ${tb.pageCount} стр.` : ''}
                  </p>
                </div>
                <Badge variant={STATUS_VARIANTS[tb.status]}>{STATUS_LABELS[tb.status]}</Badge>
              </div>

              {tb.status === 'FAILED' && tb.errorMessage ? (
                <p className="text-xs text-red-600">{tb.errorMessage}</p>
              ) : null}

              {tb.status === 'READY' ? <GenerateLessonButton textbookId={tb.id} /> : null}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
