'use client';

import { ChevronDown, Clock, Languages } from 'lucide-react';
import { useState } from 'react';

import type { ReadingPassageView } from '@/server/services/reading.service';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const LEVEL_LABELS: Record<ReadingPassageView['level'], string> = {
  BEGINNER: 'Новичок',
  INTERMEDIATE: 'Средний',
  ADVANCED: 'Продвинутый',
};

export function ReadingList({ passages }: { passages: ReadingPassageView[] }) {
  const [openId, setOpenId] = useState<string | null>(passages[0]?.id ?? null);

  if (passages.length === 0) {
    return (
      <Card className="py-8 text-center text-sm text-slate-400">
        Тексты для чтения пока не добавлены
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {passages.map((passage) => (
        <PassageCard
          key={passage.id}
          passage={passage}
          open={openId === passage.id}
          onToggle={() =>
            setOpenId((current) => (current === passage.id ? null : passage.id))
          }
        />
      ))}
    </div>
  );
}

function PassageCard({
  passage,
  open,
  onToggle,
}: {
  passage: ReadingPassageView;
  open: boolean;
  onToggle: () => void;
}) {
  const [showTranslation, setShowTranslation] = useState(false);

  return (
    <Card className="overflow-hidden !p-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <div>
          <p className="font-medium text-slate-900">{passage.title}</p>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
            <Badge variant="neutral">{LEVEL_LABELS[passage.level]}</Badge>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {passage.estimatedMinutes} мин
            </span>
          </div>
        </div>
        <ChevronDown
          className={cn(
            'h-5 w-5 flex-shrink-0 text-slate-400 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {open ? (
        <div className="border-t border-slate-100 px-4 py-4">
          <button
            type="button"
            onClick={() => setShowTranslation((s) => !s)}
            className="text-brand-600 mb-3 flex items-center gap-1.5 text-xs font-medium"
          >
            <Languages className="h-3.5 w-3.5" />
            {showTranslation ? 'Скрыть перевод' : 'Показать перевод'}
          </button>
          <div className="flex flex-col gap-3">
            {passage.sentences.map((sentence, i) => (
              <div key={i}>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-xl leading-relaxed text-slate-900"
                >
                  {sentence.arabic}
                </p>
                {showTranslation ? (
                  <p className="mt-0.5 text-sm text-slate-500">
                    {sentence.translationRu}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
