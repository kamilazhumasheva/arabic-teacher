'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // В проде сюда стоит подключить систему мониторинга ошибок (Sentry
    // и т.п.) — пока просто логируем на сервер/в консоль браузера.
    console.error('Unhandled app error:', error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-xl font-semibold text-slate-900">Что-то пошло не так</h1>
      <p className="max-w-xs text-sm text-slate-500">
        Произошла непредвиденная ошибка. Попробуйте обновить страницу — если
        не поможет, вернитесь чуть позже.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-medium text-white"
      >
        Попробовать снова
      </button>
    </main>
  );
}
