import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import './globals.css';
import { env } from '@/shared/config/env';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: {
    default: 'Arabic App — изучение арабского языка',
    template: '%s · Arabic App',
  },
  description:
    'Словарь с интервальным повторением, грамматика, аудирование и практика письма арабских букв.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" dir="ltr" className={inter.variable}>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
