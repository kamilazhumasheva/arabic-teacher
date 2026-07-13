'use client';

import { useActionState } from 'react';

import { initialUploadState } from '../action-state';
import { uploadTextbookAction } from '../actions';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { FormMessage } from '@/shared/ui/form-message';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';

export function TextbookUploadForm() {
  const [state, formAction, isPending] = useActionState(
    uploadTextbookAction,
    initialUploadState,
  );

  return (
    <Card>
      <p className="mb-3 text-sm font-medium text-slate-700">Загрузить учебник (PDF)</p>
      <form action={formAction} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="title">Название</Label>
          <Input
            id="title"
            name="title"
            type="text"
            required
            placeholder="Например: Мединский курс, часть 1"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="file">Файл PDF</Label>
          <input
            id="file"
            name="file"
            type="file"
            accept="application/pdf"
            required
            className="text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700"
          />
        </div>

        <FormMessage type="error">{state.error}</FormMessage>
        <FormMessage type="success">{state.success}</FormMessage>

        <Button type="submit" disabled={isPending}>
          {isPending ? 'Загружаем и извлекаем текст…' : 'Загрузить'}
        </Button>
      </form>
      <p className="mt-2 text-xs text-slate-400">
        До 20 МБ. Текст извлекается автоматически; учебники-сканы без текстового слоя
        (фото страниц) пока распознать нельзя.
      </p>
    </Card>
  );
}
