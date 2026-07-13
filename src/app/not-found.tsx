import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <p dir="rtl" lang="ar" className="font-arabic text-brand-600 text-4xl">
        غَيْر مَوْجُود
      </p>
      <h1 className="text-xl font-semibold text-slate-900">Страница не найдена</h1>
      <p className="max-w-xs text-sm text-slate-500">
        Такой страницы нет — возможно, ссылка устарела или в адресе опечатка.
      </p>
      <Link
        href="/"
        className="bg-brand-600 mt-2 rounded-full px-5 py-2.5 text-sm font-medium text-white"
      >
        На главную
      </Link>
    </main>
  );
}
