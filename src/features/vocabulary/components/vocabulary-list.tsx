'use client';

import { Check, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import type { VocabularyWordView } from '@/server/services/vocabulary.service';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { cn } from '@/shared/lib/utils';

const FILTERS = [
  { value: 'all', label: 'Все' },
  { value: 'learned', label: 'Изучено' },
  { value: 'new', label: 'Новые' },
] as const;

type Filter = (typeof FILTERS)[number]['value'];

const LEVEL_LABELS: Record<VocabularyWordView['level'], string> = {
  BEGINNER: 'Новичок',
  INTERMEDIATE: 'Средний',
  ADVANCED: 'Продвинутый',
};

export function VocabularyList({ words }: { words: VocabularyWordView[] }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filteredWords = useMemo(() => {
    return words.filter((word) => {
      if (filter === 'learned' && !word.learned) return false;
      if (filter === 'new' && word.learned) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        word.translationRu.toLowerCase().includes(q) ||
        word.transliteration.toLowerCase().includes(q) ||
        word.arabic.includes(q)
      );
    });
  }, [words, query, filter]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск слова…"
          className="pl-9"
        />
      </div>

      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
              filter === f.value
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-slate-400">
        {filteredWords.length} {filteredWords.length === 1 ? 'слово' : 'слов'}
      </p>

      <div className="flex flex-col gap-2.5">
        {filteredWords.map((word) => (
          <WordRow key={word.id} word={word} />
        ))}
        {filteredWords.length === 0 ? (
          <Card className="py-8 text-center text-sm text-slate-400">
            Ничего не найдено
          </Card>
        ) : null}
      </div>
    </div>
  );
}

function WordRow({ word }: { word: VocabularyWordView }) {
  return (
    <Card className="flex items-center justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <p dir="rtl" lang="ar" className="font-arabic text-2xl text-slate-900">
            {word.arabic}
          </p>
          <span className="text-xs text-slate-400">{word.transliteration}</span>
        </div>
        <p className="mt-0.5 text-sm text-slate-600">{word.translationRu}</p>
      </div>
      <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
        <Badge variant="neutral">{LEVEL_LABELS[word.level]}</Badge>
        {word.learned ? (
          <span className="text-brand-600 flex items-center gap-1 text-xs">
            <Check className="h-3.5 w-3.5" /> изучено
          </span>
        ) : null}
      </div>
    </Card>
  );
}
