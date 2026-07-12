export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-3xl font-semibold text-brand-900">
        Arabic App
      </h1>
      <p className="text-slate-600">
        Проект инициализирован. Курсы, словарь, грамматика, аудио и практика
        письма будут собираться поэтапно — см.{' '}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">
          docs/ROADMAP.md
        </code>
        .
      </p>
      <p dir="rtl" lang="ar" className="font-arabic text-2xl text-brand-600">
        مرحبا بالعالم
      </p>
    </main>
  );
}
