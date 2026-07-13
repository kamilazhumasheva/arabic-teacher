'use client';

import { Info, Send } from 'lucide-react';
import { useState } from 'react';

import { INITIAL_ASSISTANT_MESSAGE, type ChatMessage } from '../types';
import { cn } from '@/shared/lib/utils';

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm',
          isUser
            ? 'bg-brand-600 rounded-br-sm text-white'
            : 'rounded-bl-sm bg-slate-100 text-slate-800',
        )}
      >
        {/* dir="auto" — браузер сам определяет направление построчно,
            что нужно для ответов со смешанным русским и арабским текстом. */}
        <p dir="auto" className="leading-relaxed whitespace-pre-wrap">
          {message.text || '…'}
        </p>
      </div>
    </div>
  );
}

export function ChatView({ initialMessages }: { initialMessages: ChatMessage[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>(
    initialMessages.length > 0 ? initialMessages : [INITIAL_ASSISTANT_MESSAGE],
  );
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  async function handleSend() {
    const text = input.trim();
    if (!text || isStreaming) return;

    const userMessage: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text };
    const assistantId = `a-${Date.now()}`;

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantId, role: 'assistant', text: '' },
    ]);
    setInput('');
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text }),
      });

      if (response.status === 429) {
        throw new Error('rate_limited');
      }
      if (!response.ok || !response.body) {
        throw new Error(`request failed: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + chunk } : m)),
        );
      }
    } catch (error) {
      console.error('Chat request failed:', error);
      const errorText =
        error instanceof Error && error.message === 'rate_limited'
          ? 'Слишком много сообщений подряд. Подождите немного и попробуйте снова.'
          : 'Не удалось получить ответ. Проверьте соединение и попробуйте ещё раз.';
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, text: errorText } : m)),
      );
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-9.5rem)] flex-col">
      <div className="mb-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
        Ответы генерирует Claude по системному промпту преподавателя
        (src/features/chat/system-prompt.ts). Если ответа нет — проверьте
        ANTHROPIC_API_KEY на сервере.
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pb-3">
        {messages.map((message) => (
          <Bubble key={message.id} message={message} />
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 border-t border-slate-100 pt-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Напишите сообщение…"
          disabled={isStreaming}
          className="focus-visible:ring-brand-500 h-10 flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          aria-label="Отправить"
          className="bg-brand-600 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-white disabled:opacity-40"
          disabled={!input.trim() || isStreaming}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
