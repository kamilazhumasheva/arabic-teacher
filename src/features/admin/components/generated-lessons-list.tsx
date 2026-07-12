import type { GeneratedLesson, Textbook } from '@prisma/client';

import type { GeneratedLessonContent } from '../schemas';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';

type LessonWithTextbook = GeneratedLesson & { textbook: Textbook };

export function GeneratedLessonsList({ lessons }: { lessons: LessonWithTextbook[] }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">
        Черновики уроков из учебников
      </p>
      <div className="flex flex-col gap-2">
        {lessons.length === 0 ? (
          <Card className="py-6 text-center text-sm text-slate-400">
            Пока нет сгенерированных уроков
          </Card>
        ) : (
          lessons.map((lesson) => {
            const content = lesson.content as unknown as GeneratedLessonContent;
            return (
              <Card key={lesson.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">{lesson.title}</p>
                    <p className="truncate text-xs text-slate-400">
                      из «{lesson.textbook.title}»
                    </p>
                  </div>
                  <Badge variant="warning">черновик</Badge>
                </div>
                {content.summary ? (
                  <p className="mt-2 text-xs text-slate-500">{content.summary}</p>
                ) : null}
                <p className="mt-2 text-xs text-slate-400">
                  Слов: {content.vocabulary.length} · заданий: {content.exercises.length}
                </p>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
