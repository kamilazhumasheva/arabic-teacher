export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center gap-4 px-6">
      <nav className="mb-4 flex gap-4 self-end text-sm">
        <a href="/login" className="hover:text-brand-600 text-slate-600">
          Войти
        </a>
        <a href="/register" className="text-brand-600 font-medium hover:underline">
          Регистрация
        </a>
      </nav>
      <h1 className="text-brand-900 text-3xl font-semibold">Arabic App</h1>
      <p className="text-slate-600">
        Проект инициализирован. Курсы, словарь, грамматика, аудио и практика письма будут
        собираться поэтапно — см.{' '}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
          docs/ROADMAP.md
        </code>
        .
      </p>
      <p dir="rtl" lang="ar" className="font-arabic text-brand-600 text-2xl">
        مَرْحَبًا بِالعَالَم
      </p>
    </main>
  );
}
