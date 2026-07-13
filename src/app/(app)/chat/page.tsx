import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { ChatView } from '@/features/chat/components/chat-view';
import { getChatHistoryForDisplay } from '@/server/services/ai-tutor.service';
import { createClient } from '@/shared/lib/supabase/server';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Чат с ИИ' };

export default async function ChatPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const history = await getChatHistoryForDisplay(user.id);

  return (
    <div>
      <PageHeader title="Чат с ИИ" subtitle="Практикуйте диалог" />
      <ChatView initialMessages={history} />
    </div>
  );
}
