'use client';

import { Bell, Globe, LogOut, Moon, Shield, Target } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { signOutAction } from '@/features/auth/actions';
import { Card } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

const DAILY_GOALS = [5, 10, 15, 30];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'relative h-6 w-11 flex-shrink-0 rounded-full transition-colors',
        checked ? 'bg-brand-600' : 'bg-slate-200',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-[22px]' : 'translate-x-0.5',
        )}
      />
    </button>
  );
}

export function SettingsView() {
  // Локальное состояние для демонстрации — сохранение в профиль пользователя
  // появится вместе с реальным экраном профиля (Фаза 5).
  const [dailyGoal, setDailyGoal] = useState(15);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [interfaceLang, setInterfaceLang] = useState<'ru' | 'en'>('ru');

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-700">
          <Target className="h-4 w-4 text-brand-500" />
          Цель на день
        </div>
        <div className="grid grid-cols-4 gap-2">
          {DAILY_GOALS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              onClick={() => setDailyGoal(minutes)}
              className={cn(
                'rounded-xl py-2.5 text-sm font-medium transition-colors',
                dailyGoal === minutes
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600',
              )}
            >
              {minutes} мин
            </button>
          ))}
        </div>
      </Card>

      <Card className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Bell className="h-4 w-4 text-brand-500" />
          Напоминания о занятиях
        </div>
        <Toggle
          checked={notifications}
          onChange={() => setNotifications((v) => !v)}
          label="Напоминания о занятиях"
        />
      </Card>

      <Card className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Moon className="h-4 w-4 text-brand-500" />
          Тёмная тема
        </div>
        <Toggle
          checked={darkMode}
          onChange={() => setDarkMode((v) => !v)}
          label="Тёмная тема"
        />
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-700">
          <Globe className="h-4 w-4 text-brand-500" />
          Язык интерфейса
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(['ru', 'en'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setInterfaceLang(lang)}
              className={cn(
                'rounded-xl py-2.5 text-sm font-medium transition-colors',
                interfaceLang === lang
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600',
              )}
            >
              {lang === 'ru' ? 'Русский' : 'English'}
            </button>
          ))}
        </div>
      </Card>

      <Link
        href="/admin"
        className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 active:bg-slate-50"
      >
        <Shield className="h-4 w-4" />
        Панель администратора
      </Link>

      <form action={signOutAction}>
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-3 text-sm font-medium text-red-600 active:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Выйти из аккаунта
        </button>
      </form>
    </div>
  );
}
