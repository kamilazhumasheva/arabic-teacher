'use client';

import { Download, FileText } from 'lucide-react';
import { useMemo, useState } from 'react';

import { categoryLabels, mockPdfDocuments, type PdfDocument } from '../mock-data';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const FILTERS = [
  { value: 'all', label: 'Все' },
  { value: 'writing', label: categoryLabels.writing },
  { value: 'vocabulary', label: categoryLabels.vocabulary },
  { value: 'grammar', label: categoryLabels.grammar },
] as const;

type Filter = (typeof FILTERS)[number]['value'];

export function PdfLibrary() {
  const [filter, setFilter] = useState<Filter>('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const documents = useMemo(
    () =>
      filter === 'all'
        ? mockPdfDocuments
        : mockPdfDocuments.filter((doc) => doc.category === filter),
    [filter],
  );

  function handleDownload(id: string) {
    // TODO: реальная выдача файла из Supabase Storage (см. features/audio
    // для похожего паттерна хранения ассетов).
    setDownloadingId(id);
    window.setTimeout(() => setDownloadingId(null), 1500);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={cn(
              'flex-shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
              filter === f.value ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5">
        {documents.map((doc) => (
          <DocumentRow
            key={doc.id}
            doc={doc}
            downloading={downloadingId === doc.id}
            onDownload={() => handleDownload(doc.id)}
          />
        ))}
      </div>
    </div>
  );
}

function DocumentRow({
  doc,
  downloading,
  onDownload,
}: {
  doc: PdfDocument;
  downloading: boolean;
  onDownload: () => void;
}) {
  return (
    <Card className="flex items-start gap-3">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-50">
        <FileText className="h-5 w-5 text-brand-600" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-slate-900">{doc.title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{doc.description}</p>
        <div className="mt-2 flex items-center gap-2">
          <Badge variant="neutral">{categoryLabels[doc.category]}</Badge>
          <span className="text-xs text-slate-400">
            {doc.pages} стр. · {(doc.sizeKb / 1024).toFixed(1)} МБ
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onDownload}
        disabled={downloading}
        aria-label={`Скачать: ${doc.title}`}
        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 disabled:opacity-50"
      >
        <Download className={cn('h-4 w-4', downloading && 'animate-pulse')} />
      </button>
    </Card>
  );
}
