'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { levelLabels, mockGrammarTopics, type GrammarTopic } from '../mock-data';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

export function GrammarList() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3">
      {mockGrammarTopics.map((topic) => (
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
  topic: GrammarTopic;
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
            {levelLabels[topic.level]}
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
                  <span className="text-xs text-slate-400">{example.transliteration}</span>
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
