'use client';

import { UploadCloud } from 'lucide-react';
import { useActionState } from 'react';

import { initialPublishLessonState } from '../action-state';
import { publishLessonAction } from '../actions';
import { FormMessage } from '@/shared/ui/form-message';

export function PublishLessonButton({
  generatedLessonId,
}: {
  generatedLessonId: string;
}) {
  const [state, formAction, isPending] = useActionState(
    publishLessonAction,
    initialPublishLessonState,
  );

  return (
    <form action={formAction} className="mt-2 flex flex-col gap-2">
      <input type="hidden" name="generatedLessonId" value={generatedLessonId} />
      <button
        type="submit"
        disabled={isPending}
        className="bg-brand-600 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-white disabled:opacity-50"
      >
        <UploadCloud className="h-3.5 w-3.5" />
        {isPending ? 'Публикуем…' : 'Опубликовать урок и слова'}
      </button>
      {state.error ? <FormMessage type="error">{state.error}</FormMessage> : null}
      {state.success ? <FormMessage type="success">{state.success}</FormMessage> : null}
    </form>
  );
}
