import type { Metadata } from 'next';

import { VoicePractice } from '@/features/voice/components/voice-practice';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Голос' };

export default function VoicePage() {
  return (
    <div>
      <PageHeader title="Голос" subtitle="Практика произношения" />
      <VoicePractice />
    </div>
  );
}
