import { BottomNav } from '@/shared/ui/bottom-nav';

/**
 * Оболочка авторизованного приложения: единый мобильный контейнер
 * (по центру на десктопе, во весь экран на телефоне) + нижняя навигация.
 * Маршруты внутри этой группы защищены middleware (см. src/shared/lib/supabase/middleware.ts).
 */
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="relative mx-auto min-h-screen w-full max-w-md bg-slate-50">
        <div className="px-4 pb-24 pt-6">{children}</div>
        <BottomNav />
      </div>
    </div>
  );
}
