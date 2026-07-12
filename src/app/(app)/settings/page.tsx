import type { Metadata } from 'next';

import { SettingsView } from '@/features/settings/components/settings-view';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Настройки' };

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Настройки" />
      <SettingsView />
    </div>
  );
}
