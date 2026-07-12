import type { Metadata } from 'next';

import { ChatView } from '@/features/chat/components/chat-view';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Чат с ИИ' };

export default function ChatPage() {
  return (
    <div>
      <PageHeader title="Чат с ИИ" subtitle="Практикуйте диалог" />
      <ChatView />
    </div>
  );
}
