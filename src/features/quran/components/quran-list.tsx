'use client';

import { ChevronDown, Info } from 'lucide-react';
import { useState } from 'react';

import type { SurahView } from '@/server/services/quran.service';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const REVELATION_LABELS: Record<SurahView['revelation'], string> = {
  MECCAN: 'Мекканская',
  MEDINAN: 'Мединская',
};

export function QuranList({ surahs }: { surahs: SurahView[] }) {
  const [openId, setOpenId] = useState<string | null>(surahs[0]?.id ?? null);

  if (surahs.length === 0) {
    return (
      <Card className="py-8 text-center text-sm text-slate-400">
        Суры пока не добавлены
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-2 rounded-2xl bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
        <span>
          Пересказ рядом с аятами — учебный, а не богословский перевод; он помогает понять
          общий смысл слов при чтении.
        </span>
      </div>

      {surahs.map((surah) => (
        <SurahCard
          key={surah.id}
          surah={surah}
          open={openId === surah.id}
          onToggle={() =>
            setOpenId((current) => (current === surah.id ? null : surah.id))
          }
        />
      ))}
    </div>
  );
}

function SurahCard({
  surah,
  open,
  onToggle,
}: {
  surah: SurahView;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <Card className="overflow-hidden !p-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-medium text-slate-500">
            {surah.number}
          </span>
          <div>
            <div className="flex items-baseline gap-2">
              <p dir="rtl" lang="ar" className="font-arabic text-lg text-slate-900">
                {surah.nameArabic}
              </p>
              <span className="text-xs text-slate-400">{surah.nameTransliteration}</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
              <span>{surah.nameRu}</span>
              <Badge variant="neutral">{REVELATION_LABELS[surah.revelation]}</Badge>
              <span>{surah.verseCount} аятов</span>
            </div>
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
          {surah.verses && surah.verses.length > 0 ? (
            <div className="flex flex-col gap-4">
              {surah.verses.map((verse) => (
                <div key={verse.number} className="flex gap-3">
                  <span className="bg-brand-50 text-brand-700 mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-medium">
                    {verse.number}
                  </span>
                  <div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-2xl leading-relaxed text-slate-900"
                    >
                      {verse.arabic}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{verse.transliteration}</p>
                    <p className="mt-0.5 text-sm text-slate-600">{verse.meaning}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Текст аятов появится в следующем обновлении.
            </p>
          )}
        </div>
      ) : null}
    </Card>
  );
}
