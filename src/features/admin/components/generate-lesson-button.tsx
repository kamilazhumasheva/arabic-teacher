'use client';

import { Sparkles } from 'lucide-react';
import { useActionState } from 'react';

import { initialGenerateLessonState } from '../action-state';
import { generateLessonAction } from '../actions';
import { FormMessage } from '@/shared/ui/form-message';

export function GenerateLessonButton({ textbookId }: { textbookId: string }) {
  const [state, formAction, isPending] = useActionState(
    generateLessonAction,
    initialGenerateLessonState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="textbookId" value={textbookId} />
      <button
        type="submit"
        disabled={isPending}
        className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 py-2 text-xs font-medium text-slate-700 disabled:opacity-50"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {isPending ? 'Генерируем урок…' : 'Сгенерировать урок из учебника'}
      </button>
      {state.error ? <FormMessage type="error">{state.error}</FormMessage> : null}
      {state.success ? <FormMessage type="success">{state.success}</FormMessage> : null}
    </form>
  );
}
