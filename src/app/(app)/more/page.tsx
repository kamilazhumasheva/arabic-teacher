import type { Metadata } from 'next';
import {
  BarChart3,
  BookOpenText,
  BookText,
  ChevronRight,
  FileText,
  GraduationCap,
  Mic,
  MessageCircle,
  Settings,
} from 'lucide-react';
import Link from 'next/link';

import { Card } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Ещё' };

const MORE_ITEMS = [
  { href: '/reading', label: 'Чтение', description: 'Короткие тексты для практики', icon: BookOpenText },
  { href: '/grammar', label: 'Грамматика', description: 'Темы от простого к сложному', icon: GraduationCap },
  { href: '/voice', label: 'Голос', description: 'Практика произношения', icon: Mic },
  { href: '/quran', label: 'Коран', description: 'Чтение и разбор аятов', icon: BookText },
  { href: '/chat', label: 'Чат с ИИ', description: 'Практикуйте диалог', icon: MessageCircle },
  { href: '/pdf', label: 'Материалы', description: 'PDF-прописи и карточки для печати', icon: FileText },
  { href: '/progress', label: 'Прогресс', description: 'Ваша статистика обучения', icon: BarChart3 },
  { href: '/settings', label: 'Настройки', description: 'Цель, уведомления, тема', icon: Settings },
] as const;

export default function MorePage() {
  return (
    <div>
      <PageHeader title="Ещё" />
      <div className="flex flex-col gap-2.5">
        {MORE_ITEMS.map(({ href, label, description, icon: Icon }) => (
          <Link key={href} href={href}>
            <Card className="flex items-center gap-3 transition-colors active:bg-slate-50">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-50">
                <Icon className="h-5 w-5 text-brand-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-900">{label}</p>
                <p className="text-xs text-slate-500">{description}</p>
              </div>
              <ChevronRight className="h-5 w-5 flex-shrink-0 text-slate-300" />
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
