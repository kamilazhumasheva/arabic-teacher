'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import type { GrammarTopicView } from '@/server/services/grammar.service';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const LEVEL_LABELS: Record<GrammarTopicView['level'], string> = {
  BEGINNER: 'Новичок',
  INTERMEDIATE: 'Средний',
  ADVANCED: 'Продвинутый',
};

export function GrammarList({ topics }: { topics: GrammarTopicView[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (topics.length === 0) {
    return (
      <Card className="py-8 text-center text-sm text-slate-400">
        Темы грамматики пока не добавлены
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {topics.map((topic) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          open={openId === topic.id}
          onToggle={() =>
            setOpenId((current) => (current === topic.id ? null : topic.id))
          }
        />
      ))}
    </div>
  );
}

function TopicCard({
  topic,
  open,
  onToggle,
}: {
  topic: GrammarTopicView;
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
        <div>
          <p className="font-medium text-slate-900">{topic.title}</p>
          <Badge variant="neutral" className="mt-1.5">
            {LEVEL_LABELS[topic.level]}
          </Badge>
        </div>
        <ChevronDown
          className={cn(
            'h-5 w-5 flex-shrink-0 text-slate-400 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {open ? (
        <div className="flex flex-col gap-4 border-t border-slate-100 px-4 py-4">
          <p className="text-sm leading-relaxed text-slate-600">{topic.explanation}</p>
          <div className="flex flex-col gap-2">
            {topic.examples.map((example, i) => (
              <div key={i} className="rounded-xl bg-slate-50 px-3 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p dir="rtl" lang="ar" className="font-arabic text-xl text-slate-900">
                    {example.arabic}
                  </p>
                  <span className="text-xs text-slate-400">
                    {example.transliteration}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-slate-600">{example.translationRu}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
